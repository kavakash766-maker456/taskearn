// src/app/admin/page.tsx - Admin dashboard
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import api from "@/lib/api"
import { motion } from "framer-motion"

export default function AdminPage() {
  const router = useRouter()
  const { user, accessToken } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!accessToken || (user && !["ADMIN", "SUPER_ADMIN"].includes(user.role))) {
      router.push("/dashboard")
      return
    }

    fetchAdminStats()
  }, [accessToken, user])

  const fetchAdminStats = async () => {
    try {
      const response = await api.get("/admin/dashboard")
      setStats(response.data.data)
    } catch (error) {
      console.error("Failed to fetch admin stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!accessToken) return null

  return (
    <div className="min-h-screen section">
      <div className="container-max">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-4 gap-6">
            {/* Total Users */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="card"
            >
              <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Total Users
              </div>
              <div className="text-3xl font-bold mt-2">
                {stats?.totalUsers || 0}
              </div>
            </motion.div>

            {/* Active Jobs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="card"
            >
              <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Active Jobs
              </div>
              <div className="text-3xl font-bold mt-2">
                {stats?.activeJobs || 0}
              </div>
            </motion.div>

            {/* Pending Withdrawals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="card"
            >
              <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Pending Withdrawals
              </div>
              <div className="text-3xl font-bold mt-2">
                {stats?.pendingWithdrawals || 0}
              </div>
            </motion.div>

            {/* Commission */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="card bg-gradient-to-br from-primary to-primary/70 text-white"
            >
              <div className="text-sm font-semibold opacity-90">
                Commission %
              </div>
              <div className="text-3xl font-bold mt-2">
                {stats?.platformSettings?.commissionPercentage || 10}%
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
