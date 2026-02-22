// src/app/dashboard/layout.tsx - Dashboard layout
"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import Link from "next/link"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, accessToken, loading } = useAuth()

  if (!loading && !accessToken) {
    router.push("/login")
    return null
  }

  const menuItems = [
    { label: "Overview", href: "/dashboard" },
    { label: "My Jobs", href: "/dashboard/jobs" },
    { label: "Wallet", href: "/dashboard/wallet" },
    { label: "Earnings", href: "/dashboard/earnings" },
    { label: "Profile Settings", href: "/dashboard/settings" },
  ]

  if (user?.role === "EMPLOYER") {
    menuItems.push({ label: "Posted Jobs", href: "/dashboard/posted-jobs" })
  }

  return (
    <div className="min-h-screen section">
      <div className="container-max">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="card h-fit">
            <h3 className="font-bold mb-6">Menu</h3>
            <nav className="space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block px-4 py-2 rounded-lg hover:bg-primary/10 text-primary transition"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <div className="md:col-span-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
