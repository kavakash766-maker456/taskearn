// src/app/dashboard/wallet/page.tsx - Wallet page
"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { motion } from "framer-motion"

export default function WalletPage() {
  const [balance, setBalance] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [depositAmount, setDepositAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")

  useEffect(() => {
    fetchBalance()
  }, [])

  const fetchBalance = async () => {
    try {
      const response = await api.get("/wallet/balance")
      setBalance(response.data.data)
    } catch (error) {
      console.error("Failed to fetch balance:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post("/wallet/deposit", {
        amount: parseFloat(depositAmount),
        paymentMethodId: "stripe",
      })
      alert("Deposit successful!")
      setDepositAmount("")
      fetchBalance()
    } catch (error: any) {
      alert(error.response?.data?.message || "Deposit failed")
    }
  }

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post("/wallet/withdraw", {
        amount: parseFloat(withdrawAmount),
        bankDetails: "account-xxxxx",
      })
      alert("Withdrawal request submitted!")
      setWithdrawAmount("")
      fetchBalance()
    } catch (error: any) {
      alert(error.response?.data?.message || "Withdrawal failed")
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">Wallet</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-br from-primary to-primary/70 text-white"
        >
          <div className="text-sm opacity-90">Available Balance</div>
          <div className="text-4xl font-bold mt-2">
            ${balance?.walletBalance.toFixed(2)}
          </div>
        </motion.div>

        {/* Total Earnings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card bg-gradient-to-br from-secondary to-secondary/70 text-white"
        >
          <div className="text-sm opacity-90">Total Earnings</div>
          <div className="text-4xl font-bold mt-2">
            ${balance?.totalEarnings.toFixed(2)}
          </div>
        </motion.div>

        {/* Total Spent */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="text-sm text-slate-600">Total Spent</div>
          <div className="text-4xl font-bold mt-2">
            ${balance?.totalSpent ? balance.totalSpent.toFixed(2) : "0.00"}
          </div>
        </motion.div>
      </div>

      {/* Actions */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Deposit */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Add Funds</h2>
          <form onSubmit={handleDeposit} className="space-y-4">
            <div>
              <label className="block font-semibold mb-2">Amount (USD)</label>
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg"
                min="0.01"
                step="0.01"
                required
              />
            </div>
            <button type="submit" className="w-full btn btn-primary">
              Deposit
            </button>
          </form>
        </div>

        {/* Withdraw */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Request Withdrawal</h2>
          <form onSubmit={handleWithdrawal} className="space-y-4">
            <div>
              <label className="block font-semibold mb-2">Amount (USD)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Minimum: $10"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg"
                min="10"
                max={balance?.walletBalance}
                step="0.01"
                required
              />
            </div>
            <button type="submit" className="w-full btn btn-secondary">
              Request Withdrawal
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
