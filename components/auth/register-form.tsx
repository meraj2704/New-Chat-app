"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface RegisterFormProps {
  onSwitchToLogin: () => void
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Registration failed")
      }

      // Registration successful → switch to login
      onSwitchToLogin()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full bg-gradient-card border-purple-200/50 dark:border-purple-700/30 shadow-2xl shadow-purple-500/10 dark:shadow-purple-500/20 backdrop-blur-sm">
      <CardHeader className="space-y-1 bg-gradient-to-r from-coral-50/50 to-purple-50/30 dark:from-coral-900/20 dark:to-purple-900/10 rounded-t-lg">
        <CardTitle className="text-2xl font-[family-name:var(--font-space-grotesk)] bg-gradient-to-r from-coral-500 to-purple-600 bg-clip-text text-transparent">
          Create account
        </CardTitle>
        <CardDescription>Enter your information to create a new account</CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border-purple-200/50 dark:border-purple-700/30 focus:ring-purple-500/20 focus:border-purple-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-purple-200/50 dark:border-purple-700/30 focus:ring-purple-500/20 focus:border-purple-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-purple-200/50 dark:border-purple-700/30 focus:ring-purple-500/20 focus:border-purple-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="border-purple-200/50 dark:border-purple-700/30 focus:ring-purple-500/20 focus:border-purple-400"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:opacity-90 transition-all duration-300 shadow-lg shadow-purple-500/25"
            disabled={isLoading}
          >
            {isLoading ? "Creating account..." : "Create account"}
          </Button>

          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-transparent bg-gradient-to-r from-coral-500 to-purple-600 bg-clip-text hover:from-coral-600 hover:to-purple-700 font-medium transition-all duration-300"
            >
              Sign in
            </button>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
