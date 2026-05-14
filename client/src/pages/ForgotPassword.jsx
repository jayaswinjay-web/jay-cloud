import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cloud, Mail, ArrowLeft, Loader2, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const { forgotPassword } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await forgotPassword(email)
      setSuccess('If an account exists, a password reset link has been sent to your email.')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Cloud className="w-10 h-10 text-primary" />
            <span className="text-2xl font-bold">JAY<span className="text-primary">Cloud</span></span>
          </Link>
          <h1 className="text-3xl font-bold">Reset your password</h1>
          <p className="text-slate-400 mt-2">We'll send you a reset link</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error/30 rounded-xl text-error text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-success/10 border border-success/30 rounded-xl text-success">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-5 h-5" />
                <span className="font-medium">Email sent!</span>
              </div>
              <p className="text-sm">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-12"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="btn btn-primary w-full"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>

          <Link 
            to="/login" 
            className="flex items-center justify-center gap-2 mt-6 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
