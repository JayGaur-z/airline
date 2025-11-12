"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Plane, Menu, X, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter, usePathname } from "next/navigation"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Check if user is logged in
    const authToken = localStorage.getItem("auth_token")
    setIsAuthenticated(!!authToken)
  }, [pathname])

  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    router.push("/auth/login")
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Plane className="h-5 w-5" />
            </div>
            <span className="hidden font-bold text-lg text-primary sm:inline">SkyBook</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Book a Ticket
            </Link>
            <Link href="/staff" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Staff Info
            </Link>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <Button
                onClick={handleLogout}
                size="sm"
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline" size="sm" className="bg-transparent">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden inline-flex items-center justify-center rounded-md text-foreground hover:bg-muted p-2"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden border-t border-border py-4 space-y-3">
            <Link
              href="/"
              className="block px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted"
              onClick={() => setIsOpen(false)}
            >
              Book a Ticket
            </Link>
            <Link
              href="/staff"
              className="block px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted"
              onClick={() => setIsOpen(false)}
            >
              Staff Info
            </Link>
            <div className="px-3 pt-4 border-t border-border flex flex-col gap-2">
              {isAuthenticated ? (
                <Button
                  onClick={() => {
                    handleLogout()
                    setIsOpen(false)
                  }}
                  size="sm"
                  className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              ) : (
                <>
                  <Link href="/auth/login" className="w-full" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/signup" className="w-full" onClick={() => setIsOpen(false)}>
                    <Button size="sm" className="w-full bg-primary hover:bg-primary/90">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
