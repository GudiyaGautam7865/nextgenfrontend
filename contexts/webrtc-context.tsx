"use client"

import type React from "react"
import { createContext, useContext, useReducer, useRef } from "react"

interface CallParticipant {
  id: string
  name: string
  email: string
  avatar?: string
  isMuted: boolean
  isVideoEnabled: boolean
  stream?: MediaStream
}

interface Call {
  id: string
  type: "voice" | "video"
  status: "incoming" | "outgoing" | "connected" | "ended"
  participants: CallParticipant[]
  startTime?: Date
  endTime?: Date
  duration?: number
}

interface VoiceNote {
  id: string
  emailId: string
  duration: number
  timestamp: Date
  audioUrl: string
}

interface WebRTCState {
  currentCall: Call | null
  callHistory: Call[]
  voiceNotes: VoiceNote[]
  isRecording: boolean
  recordingDuration: number
  localStream: MediaStream | null
  remoteStreams: MediaStream[]
  devices: {
    cameras: MediaDeviceInfo[]
    microphones: MediaDeviceInfo[]
    speakers: MediaDeviceInfo[]
  }
  selectedDevices: {
    camera?: string
    microphone?: string
    speaker?: string
  }
  isScreenSharing: boolean
  error: string | null
}

type WebRTCAction =
  | { type: "START_CALL"; payload: { type: "voice" | "video"; participants: CallParticipant[] } }
  | { type: "ACCEPT_CALL" }
  | { type: "END_CALL" }
  | { type: "TOGGLE_MUTE" }
  | { type: "TOGGLE_VIDEO" }
  | { type: "START_SCREEN_SHARE" }
  | { type: "STOP_SCREEN_SHARE" }
  | { type: "START_RECORDING" }
  | { type: "STOP_RECORDING"; payload: VoiceNote }
  | { type: "UPDATE_RECORDING_DURATION"; payload: number }
  | { type: "SET_LOCAL_STREAM"; payload: MediaStream }
  | { type: "ADD_REMOTE_STREAM"; payload: MediaStream }
  | { type: "REMOVE_REMOTE_STREAM"; payload: MediaStream }
  | { type: "SET_DEVICES"; payload: WebRTCState["devices"] }
  | { type: "SELECT_DEVICE"; payload: { type: "camera" | "microphone" | "speaker"; deviceId: string } }
  | { type: "SET_ERROR"; payload: string }
  | { type: "CLEAR_ERROR" }

const initialState: WebRTCState = {
  currentCall: null,
  callHistory: [],
  voiceNotes: [],
  isRecording: false,
  recordingDuration: 0,
  localStream: null,
  remoteStreams: [],
  devices: {
    cameras: [],
    microphones: [],
    speakers: [],
  },
  selectedDevices: {},
  isScreenSharing: false,
  error: null,
}

function webrtcReducer(state: WebRTCState, action: WebRTCAction): WebRTCState {
  switch (action.type) {
    case "START_CALL":
      return {
        ...state,
        currentCall: {
          id: Date.now().toString(),
          type: action.payload.type,
          status: "outgoing",
          participants: action.payload.participants,
          startTime: new Date(),
        },
      }
    case "ACCEPT_CALL":
      return {
        ...state,
        currentCall: state.currentCall
          ? {
              ...state.currentCall,
              status: "connected",
            }
          : null,
      }
    case "END_CALL":
      if (!state.currentCall) return state
      const endedCall = {
        ...state.currentCall,
        status: "ended" as const,
        endTime: new Date(),
        duration: state.currentCall.startTime
          ? Math.floor((Date.now() - state.currentCall.startTime.getTime()) / 1000)
          : 0,
      }
      return {
        ...state,
        currentCall: null,
        callHistory: [endedCall, ...state.callHistory],
      }
    case "TOGGLE_MUTE":
      return {
        ...state,
        currentCall: state.currentCall
          ? {
              ...state.currentCall,
              participants: state.currentCall.participants.map((p, index) =>
                index === 0 ? { ...p, isMuted: !p.isMuted } : p,
              ),
            }
          : null,
      }
    case "TOGGLE_VIDEO":
      return {
        ...state,
        currentCall: state.currentCall
          ? {
              ...state.currentCall,
              participants: state.currentCall.participants.map((p, index) =>
                index === 0 ? { ...p, isVideoEnabled: !p.isVideoEnabled } : p,
              ),
            }
          : null,
      }
    case "START_SCREEN_SHARE":
      return { ...state, isScreenSharing: true }
    case "STOP_SCREEN_SHARE":
      return { ...state, isScreenSharing: false }
    case "START_RECORDING":
      return { ...state, isRecording: true, recordingDuration: 0 }
    case "STOP_RECORDING":
      return {
        ...state,
        isRecording: false,
        recordingDuration: 0,
        voiceNotes: [action.payload, ...state.voiceNotes],
      }
    case "UPDATE_RECORDING_DURATION":
      return { ...state, recordingDuration: action.payload }
    case "SET_LOCAL_STREAM":
      return { ...state, localStream: action.payload }
    case "ADD_REMOTE_STREAM":
      return { ...state, remoteStreams: [...state.remoteStreams, action.payload] }
    case "REMOVE_REMOTE_STREAM":
      return { ...state, remoteStreams: state.remoteStreams.filter((stream) => stream !== action.payload) }
    case "SET_DEVICES":
      return { ...state, devices: action.payload }
    case "SELECT_DEVICE":
      return {
        ...state,
        selectedDevices: {
          ...state.selectedDevices,
          [action.payload.type]: action.payload.deviceId,
        },
      }
    case "SET_ERROR":
      return { ...state, error: action.payload }
    case "CLEAR_ERROR":
      return { ...state, error: null }
    default:
      return state
  }
}

const WebRTCContext = createContext<{
  state: WebRTCState
  startCall: (type: "voice" | "video", participants: CallParticipant[]) => Promise<void>
  acceptCall: () => Promise<void>
  endCall: () => void
  toggleMute: () => void
  toggleVideo: () => void
  startScreenShare: () => Promise<void>
  stopScreenShare: () => void
  startVoiceRecording: () => Promise<void>
  stopVoiceRecording: (emailId: string) => Promise<void>
  getDevices: () => Promise<void>
  selectDevice: (type: "camera" | "microphone" | "speaker", deviceId: string) => void
} | null>(null)

export function WebRTCProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(webrtcReducer, initialState)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordingChunksRef = useRef<Blob[]>([])
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const startCall = async (type: "voice" | "video", participants: CallParticipant[]) => {
    try {
      const constraints = {
        audio: true,
        video: type === "video",
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      dispatch({ type: "SET_LOCAL_STREAM", payload: stream })
      dispatch({ type: "START_CALL", payload: { type, participants } })

      // Simulate call connection after 2 seconds
      setTimeout(() => {
        dispatch({ type: "ACCEPT_CALL" })
      }, 2000)
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to start call" })
    }
  }

  const acceptCall = async () => {
    try {
      const constraints = {
        audio: true,
        video: state.currentCall?.type === "video",
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      dispatch({ type: "SET_LOCAL_STREAM", payload: stream })
      dispatch({ type: "ACCEPT_CALL" })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to accept call" })
    }
  }

  const endCall = () => {
    if (state.localStream) {
      state.localStream.getTracks().forEach((track) => track.stop())
    }
    state.remoteStreams.forEach((stream) => {
      stream.getTracks().forEach((track) => track.stop())
    })
    dispatch({ type: "END_CALL" })
  }

  const toggleMute = () => {
    if (state.localStream) {
      const audioTrack = state.localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
      }
    }
    dispatch({ type: "TOGGLE_MUTE" })
  }

  const toggleVideo = () => {
    if (state.localStream) {
      const videoTrack = state.localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
      }
    }
    dispatch({ type: "TOGGLE_VIDEO" })
  }

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      dispatch({ type: "SET_LOCAL_STREAM", payload: stream })
      dispatch({ type: "START_SCREEN_SHARE" })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to start screen share" })
    }
  }

  const stopScreenShare = () => {
    dispatch({ type: "STOP_SCREEN_SHARE" })
  }

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      recordingChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordingChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.start()
      dispatch({ type: "START_RECORDING" })

      // Update recording duration every second
      recordingIntervalRef.current = setInterval(() => {
        dispatch({ type: "UPDATE_RECORDING_DURATION", payload: state.recordingDuration + 1 })
      }, 1000)
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to start recording" })
    }
  }

  const stopVoiceRecording = async (emailId: string) => {
    if (mediaRecorderRef.current && recordingIntervalRef.current) {
      mediaRecorderRef.current.stop()
      clearInterval(recordingIntervalRef.current)

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordingChunksRef.current, { type: "audio/webm" })
        const audioUrl = URL.createObjectURL(blob)

        const voiceNote: VoiceNote = {
          id: Date.now().toString(),
          emailId,
          duration: state.recordingDuration,
          timestamp: new Date(),
          audioUrl,
        }

        dispatch({ type: "STOP_RECORDING", payload: voiceNote })
      }
    }
  }

  const getDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const cameras = devices.filter((device) => device.kind === "videoinput")
      const microphones = devices.filter((device) => device.kind === "audioinput")
      const speakers = devices.filter((device) => device.kind === "audiooutput")

      dispatch({
        type: "SET_DEVICES",
        payload: { cameras, microphones, speakers },
      })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to get devices" })
    }
  }

  const selectDevice = (type: "camera" | "microphone" | "speaker", deviceId: string) => {
    dispatch({ type: "SELECT_DEVICE", payload: { type, deviceId } })
  }

  return (
    <WebRTCContext.Provider
      value={{
        state,
        startCall,
        acceptCall,
        endCall,
        toggleMute,
        toggleVideo,
        startScreenShare,
        stopScreenShare,
        startVoiceRecording,
        stopVoiceRecording,
        getDevices,
        selectDevice,
      }}
    >
      {children}
    </WebRTCContext.Provider>
  )
}

export function useWebRTC() {
  const context = useContext(WebRTCContext)
  if (!context) {
    throw new Error("useWebRTC must be used within a WebRTCProvider")
  }
  return context
}
