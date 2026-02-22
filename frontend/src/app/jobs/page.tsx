// src/app/jobs/page.tsx - Jobs listing page
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import api from "@/lib/api"
import { Job } from "@/types"
import { motion } from "framer-motion"

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState("")

  useEffect(() => {
    fetchJobs()
  }, [category])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = category ? `?category=${category}` : ""
      const response = await api.get(`/jobs${params}`)
      setJobs(response.data.data.jobs)
    } catch (error) {
      console.error("Failed to fetch jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen section">
      <div className="container-max">
        <h1 className="text-4xl font-bold mb-8">Available Jobs</h1>

        {/* Filters */}
        <div className="mb-8 flex gap-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
          >
            <option value="">All Categories</option>
            <option value="Social Media">Social Media</option>
            <option value="Surveys">Surveys</option>
            <option value="App Testing">App Testing</option>
            <option value="Data Entry">Data Entry</option>
          </select>
        </div>

        {/* Jobs List */}
        <div className="grid gap-6">
          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">No jobs found</div>
          ) : (
            jobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link href={`/jobs/${job.id}`}>
                  <div className="card hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{job.title}</h3>
                        <p className="text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">
                          {job.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                            {job.category}
                          </span>
                          <span className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm">
                            ${job.budgetPerWorker}
                          </span>
                          <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 rounded-full text-sm">
                            {job.workersRequired} workers
                          </span>
                        </div>

                        <div className="flex items-center text-sm text-slate-600 dark:text-slate-400">
                          <span>By {job.employer.username}</span>
                          <span className="ml-4">⭐ {job.employer.rating}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-bold text-secondary">
                          ${job.budgetPerWorker}
                        </div>
                        <div className="text-sm text-slate-600 dark:text-slate-400">
                          {job.submissionsCount} submissions
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
