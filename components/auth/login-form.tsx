"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { setCookie } from "cookies-next/client";

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Login failed");
      }

      const data = await res.json();
      // Save JWT to localStorage (or cookies if you prefer)
      setCookie("chat-app-token", data.token);

      // Redirect to dashboard/friends page
      router.push("/friends");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full bg-gradient-card border-purple-200/50 dark:border-purple-700/30 shadow-2xl shadow-purple-500/10 dark:shadow-purple-500/20 backdrop-blur-sm">
      <CardHeader className="space-y-1 bg-gradient-to-r from-purple-50/50 to-coral-50/30 dark:from-purple-900/20 dark:to-coral-900/10 rounded-t-lg">
        <CardTitle className="text-2xl font-[family-name:var(--font-space-grotesk)] bg-gradient-to-r from-purple-600 to-coral-500 bg-clip-text text-transparent">
          Welcome back
        </CardTitle>
        <CardDescription>
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-transparent bg-gradient-to-r from-purple-600 to-coral-500 bg-clip-text hover:from-purple-700 hover:to-coral-600 font-medium transition-all duration-300"
            >
              Sign up
            </button>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
