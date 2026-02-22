// src/components/navbar.tsx - Navigation bar component
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import { useAuthStore } from "@/lib/store"
import { motion } from "framer-motion"

export function Navbar() {
  const router = useRouter()
  const { user, isAuthenticated, loading } = useAuth()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <nav className="bg-white dark:bg-slate-900 shadow-md sticky top-0 z-50">
      <div className="container-max px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-primary">
          TaskEarn Pro
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex gap-8">
          <Link href="/jobs" className="hover:text-primary transition">
            Browse Jobs
          </Link>
          {isAuthenticated && (
            <>
              <Link href="/dashboard" className="hover:text-primary transition">
                Dashboard
              </Link>
              {user?.role === "Admin" || user?.role === "SUPER_ADMIN" ? (
                <Link href="/admin" className="hover:text-primary transition">
                  Admin
                </Link>
              ) : null}
            </>
          )}
        </div>

        {/* Auth Buttons */}
        <div className="flex gap-4">
          {!loading && (
            <>
              {isAuthenticated ? (
                <>
                  <span className="py-2">{user?.username}</span>
                  <button
                    onClick={handleLogout}
                    className="btn btn-primary"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-outline">
                    Login
                  </Link>
                  <Link href="/register" className="btn btn-primary">
                    Sign Up
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
