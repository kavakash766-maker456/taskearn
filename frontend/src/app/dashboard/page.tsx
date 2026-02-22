// src/app/dashboard/page.tsx - User dashboard
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import api from "@/lib/api"
import { useAuthStore } from "@/lib/store"
import { motion } from "framer-motion"

export default function DashboardPage() {
  const router = useRouter()
  const { user, accessToken } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!accessToken) {
      router.push("/login")
      return
    }

    fetchDashboardData()
  }, [accessToken])

  const fetchDashboardData = async () => {
    try {
      const response = await api.get("/users/profile")
      setStats(response.data.data)
    } catch (error) {
      console.error("Failed to fetch dashboard:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!accessToken) return null

  return (
    <div className="min-h-screen section">
      <div className="container-max">
        <h1 className="text-4xl font-bold mb-8">Dashboard</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Wallet Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="card bg-gradient-to-br from-primary to-primary/70 text-white"
            >
              <div className="text-sm font-semibold opacity-90">Wallet Balance</div>
              <div className="text-4xl font-bold mt-2">
                ${user?.walletBalance || "0.00"}
              </div>
              <button className="mt-4 btn bg-white text-primary hover:bg-slate-100">
                Add Funds
              </button>
            </motion.div>

            {/* Earnings Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="card bg-gradient-to-br from-secondary to-secondary/70 text-white"
            >
              <div className="text-sm font-semibold opacity-90">Total Earnings</div>
              <div className="text-4xl font-bold mt-2">
                ${user?.totalEarnings || "0.00"}
              </div>
              <div className="text-sm mt-4 opacity-90">
                From {user?.completedJobs || 0} completed jobs
              </div>
            </motion.div>

            {/* Rating Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="card"
            >
              <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Your Rating
              </div>
              <div className="text-4xl font-bold mt-2">
                ⭐ {user?.rating || "5.0"}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-4">
                Based on {user?.totalJobs || 0} jobs
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
