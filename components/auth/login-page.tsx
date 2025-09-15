// "use client"

// import type React from "react"
// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { FaceRecognitionLogin } from "@/components/security/face-recognition-login"
// import { useAuth } from "@/contexts/auth-context"
// import { useSecurity } from "@/contexts/security-context"
// import { Mail, Eye, EyeOff, Shield } from "lucide-react"
// import { Link, Navigate } from "react-router-dom"

// export function LoginPage() {
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [showPassword, setShowPassword] = useState(false)
//   const [loginMethod, setLoginMethod] = useState<"password" | "face">("password")
//   const { state, login } = useAuth()
//   const { state: securityState } = useSecurity()

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     await login(email, password)
   
//     console.log("Login attempted with:",state)
    
//   }

//    // 🔑 redirect after login
//   if (state.isAuthenticated) {
//     return <Navigate to="/" replace />
//   }

//   const handleFaceLoginSuccess = async () => {
//     // Simulate successful face recognition login
//     await login("user@example.com", "password")
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted flex items-center justify-center p-4">
//       <div className="w-full max-w-md">
//         <Card>
//           <CardHeader className="text-center">
//             <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
//               <Mail className="h-6 w-6 text-primary-foreground" />
//             </div>
//             <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
//             <CardDescription>Sign in to your NextGen Email Platform</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <Tabs value={loginMethod} onValueChange={(value) => setLoginMethod(value as "password" | "face")}>
//               <TabsList className="grid w-full grid-cols-2">
//                 <TabsTrigger value="password">Password</TabsTrigger>
//                 <TabsTrigger value="face" disabled={!securityState.settings.faceRecognitionEnabled}>
//                   <Shield className="h-4 w-4 mr-1" />
//                   Face ID
//                 </TabsTrigger>
//               </TabsList>

//               <TabsContent value="password" className="mt-6">
//                 <form onSubmit={handleSubmit} className="space-y-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="email">Email</Label>
//                     <Input
//                       id="email"
//                       type="email"
//                       placeholder="Enter your email"
//                       value={email}
//                       onChange={(e) => setEmail(e.target.value)}
//                       required
//                     />
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="password">Password</Label>
//                     <div className="relative">
//                       <Input
//                         id="password"
//                         type={showPassword ? "text" : "password"}
//                         placeholder="Enter your password"
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         required
//                       />
//                       <Button
//                         type="button"
//                         variant="ghost"
//                         size="sm"
//                         className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
//                         onClick={() => setShowPassword(!showPassword)}
//                       >
//                         {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//                       </Button>
//                     </div>
//                   </div>
//                   {state.error && <p className="text-sm text-destructive">{state.error}</p>}
//                   <Button type="submit" className="w-full" disabled={state.isLoading}>
//                     {state.isLoading ? "Signing in..." : "Sign In"}
//                   </Button>
//                 </form>
//               </TabsContent>

//               <TabsContent value="face" className="mt-6">
//                 <FaceRecognitionLogin
//                   onSuccess={handleFaceLoginSuccess}
//                   onFallback={() => setLoginMethod("password")}
//                 />
//               </TabsContent>
//             </Tabs>

//             <div className="mt-6 text-center">
//               <Button asChild variant="link" className="text-sm">
//                 <Link to="/register">Register</Link>
//               </Button>
//               <Button variant="link" className="text-sm">
//                 Forgot your password?
//               </Button>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }
