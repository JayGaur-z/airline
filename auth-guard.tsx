"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import type { ReactNode } from "react"

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const authToken = localStorage.getItem("auth_token")

    if (!authToken) {
      // If not authenticated and not on auth pages, redirect to login
      if (!pathname.startsWith("/auth")) {
        router.push("/auth/login")
      }
    } else {
      setIsAuthenticated(true)
    }

    setIsLoading(false)
  }, [pathname, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // If on auth page, always show
  if (pathname.startsWith("/auth")) {
    return children
  }

  // If authenticated, show content
  if (isAuthenticated) {
    return children
  }

  // Otherwise, show nothing (will redirect)
  return null
}
