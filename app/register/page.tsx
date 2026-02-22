"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { TreePine, UserPlus, Upload, Eye, EyeOff } from "lucide-react"

export default function RegisterPage() {
  const { register } = useApp()
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [idPreview, setIdPreview] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [secretCode, setSecretCode] = useState("")
  const [showSecretCode, setShowSecretCode] = useState(false)

  function handleIdUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setIdPreview(ev.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !email || !password || !idPreview) return
    
    setError("")
    setIsLoading(true)

    const result = await register(name, email, password, idPreview, secretCode)
    
    if (result && result.success) {
      // Check if email confirmation is needed
      if (result.error && result.error.includes("check your email")) {
        // Email confirmation required - show success message and redirect to login
        alert("Gmail Confirmed! ✉️\n\nYour account has been created successfully! Please check your email to confirm your account before logging in.")
        router.push("/login")
      } else {
        alert("Account Created Successfully! 🎉\n\nWelcome to Climbs Cares!")
        router.push("/dashboard")
      }
    } else {
      setError(result?.error || "Registration failed. Please try again.")
    }
    setIsLoading(false)
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <TreePine className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>Create Account</CardTitle>
          <CardDescription>Join the Climbs Cares community</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Juan Dela Cruz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@climbs.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="company-id">Company ID (Upload Image)</Label>
              <label
                htmlFor="company-id"
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-input p-6 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {idPreview ? (
                  <img src={idPreview} alt="Company ID Preview" className="h-24 w-full rounded-md object-cover" />
                ) : (
                  <>
                    <Upload className="h-8 w-8" />
                    <span className="text-sm">Click to upload your company ID</span>
                  </>
                )}
              </label>
              <input
                id="company-id"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleIdUpload}
                required
              />
            </div>
            
            {/* Secret Code Field - Collapsible */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setShowSecretCode(!showSecretCode)}
                className="text-sm text-muted-foreground hover:text-primary text-left"
              >
                {showSecretCode ? "▼ Hide Admin Code" : "► Have an admin code?"}
              </button>
              {showSecretCode && (
                <Input
                  id="secret-code"
                  type="password"
                  placeholder="Enter secret admin code"
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                />
              )}
              <p className="text-xs text-muted-foreground">
                Use the secret code to register as an admin. Leave blank for regular user registration.
              </p>
            </div>
            <Button type="submit" className="mt-2 gap-2" disabled={isLoading}>
              <UserPlus className="h-4 w-4" />
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
