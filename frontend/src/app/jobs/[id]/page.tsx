// src/app/jobs/[id]/page.tsx - Job detail page
"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { Job } from "@/types"
import { motion } from "framer-motion"

export default function JobDetailPage() {
  const params = useParams()
  const jobId = params.id as string
  const [job, setJob] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [proof, setProof] = useState("")

  useEffect(() => {
    fetchJob()
  }, [jobId])

  const fetchJob = async () => {
    try {
      const response = await api.get(`/jobs/${jobId}`)
      setJob(response.data.data)
    } catch (error) {
      console.error("Failed to fetch job:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      await api.post(`/jobs/${jobId}/submit`, {
        submissionText: proof,
      })
      alert("Submission successful!")
      setProof("")
    } catch (error: any) {
      alert(error.response?.data?.message || "Submission failed")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (!job) return <div className="min-h-screen flex items-center justify-center">Job not found</div>

  return (
    <div className="min-h-screen section">
      <div className="container-max max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Job Header */}
          <div className="card mb-8">
            <h1 className="text-4xl font-bold mb-4">{job.title}</h1>

            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-slate-600 dark:text-slate-400 mb-4">{job.description}</p>
                <div className="flex gap-3">
                  <span className="px-4 py-2 bg-primary/10 text-primary rounded-lg">{job.category}</span>
                  <span className="px-4 py-2 bg-secondary/10 text-secondary rounded-lg">
                    ${job.budgetPerWorker} per worker
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-secondary mb-2">${job.budgetPerWorker}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  {job.workersRequired} workers needed
                </div>
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <div className="card mb-8">
                <h2 className="text-2xl font-bold mb-4">Instructions</h2>
                <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-400">{job.instructions}</p>
              </div>

              {/* Submit Form */}
              <div className="card">
                <h2 className="text-2xl font-bold mb-6">Submit Your Proof</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block font-semibold mb-2">Your Proof</label>
                    <textarea
                      value={proof}
                      onChange={(e) => setProof(e.target.value)}
                      placeholder="Enter your proof here..."
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-primary min-h-40"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !proof}
                    className="w-full btn btn-primary"
                  >
                    {submitting ? "Submitting..." : "Submit Proof"}
                  </button>
                </form>
              </div>
            </div>

            {/* Employer Info */}
            <div>
              <div className="card sticky top-20">
                <h3 className="text-lg font-bold mb-4">About Employer</h3>

                <div className="avatar w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center text-4xl mb-4">
                  {job.employer.username[0].toUpperCase()}
                </div>

                <p className="font-semibold mb-1">{job.employer.username}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  ⭐ {job.employer.rating} rating
                </p>

                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">Job Info</p>
                  <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                    <li>📋 Category: {job.category}</li>
                    <li>👥 Workers Needed: {job.workersRequired}</li>
                    <li>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</li>
                    <li>📊 Submissions: {job.submissionsCount}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
