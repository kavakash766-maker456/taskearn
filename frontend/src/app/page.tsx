// src/app/page.tsx - Home page
"use client"

import Link from "next/link"
import { motion } from "framer-motion"

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="section bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="container-max">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl font-bold mb-4">
                Earn Money with Micro Jobs
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 mb-6">
                Join TaskEarn Pro and start earning by completing simple tasks or posting jobs for workers worldwide.
              </p>
              <div className="flex gap-4">
                <Link href="/register" className="btn btn-primary">
                  Get Started
                </Link>
                <Link href="/jobs" className="btn btn-outline">
                  Browse Jobs
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-gradient-to-br from-primary to-secondary rounded-2xl h-80"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section">
        <div className="container-max">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose TaskEarn Pro?</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Easy to Use",
                description: "User-friendly interface designed for everyone",
                icon: "✨",
              },
              {
                title: "Secure Payments",
                description: "Your funds are protected with escrow system",
                icon: "🔒",
              },
              {
                title: "Global Community",
                description: "Connect with workers and employers worldwide",
                icon: "🌍",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="card text-center"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gradient-to-r from-primary to-secondary text-white">
        <div className="container-max text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-xl mb-8">Join thousands of users earning money on TaskEarn Pro</p>
          <Link href="/register" className="btn bg-white text-primary hover:bg-slate-100">
            Create Account
          </Link>
        </div>
      </section>
    </div>
  )
}
