// "use client"

// import React, { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { useAuth } from "@/contexts/auth-context"
// import { Navigate } from "react-router-dom"

// export function RegisterPage() {
//   const { state, register } = useAuth()

//   const [formData, setFormData] = useState({
//     name: "",
//     username: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     mobile: "",
//     dob: "",
//     gender: "",
//   })

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target
//     setFormData((prev) => ({ ...prev, [name]: value }))
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     await register(formData)

//      return <Navigate to="/login" replace />
//   }

//   // 🔹 If already registered & authenticated → redirect home
//   if (state.isAuthenticated) {
//     return <Navigate to="/" replace />
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted flex items-center justify-center p-4">
//       <div className="w-full max-w-md">
//         <Card>
//           <CardHeader className="text-center">
//             <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
//               📝
//             </div>
//             <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
//             <CardDescription>Sign up to get started with NextGen Email Platform</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="name">Full Name</Label>
//                 <Input id="name" name="name" type="text" value={formData.name} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="username">Username</Label>
//                 <Input id="username" name="username" type="text" value={formData.username} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="password">Password</Label>
//                 <Input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="confirmPassword">Confirm Password</Label>
//                 <Input
//                   id="confirmPassword"
//                   name="confirmPassword"
//                   type="password"
//                   value={formData.confirmPassword}
//                   onChange={handleChange}
//                   required
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="mobile">Mobile</Label>
//                 <Input id="mobile" name="mobile" type="tel" value={formData.mobile} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="dob">Date of Birth</Label>
//                 <Input id="dob" name="dob" type="date" value={formData.dob} onChange={handleChange} required />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="gender">Gender</Label>
//                 <select
//                   id="gender"
//                   name="gender"
//                   value={formData.gender}
//                   onChange={handleChange}
//                   className="w-full border rounded-md p-2"
//                   required
//                 >
//                   <option value="">Select Gender</option>
//                   <option value="male">Male</option>
//                   <option value="female">Female</option>
//                   <option value="other">Other</option>
//                 </select>
//               </div>

//               {state.error && <p className="text-sm text-destructive">{state.error}</p>}

//               <Button type="submit" className="w-full" disabled={state.isLoading}>
//                 {state.isLoading ? "Registering..." : "Register"}
//               </Button>
//             </form>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }
