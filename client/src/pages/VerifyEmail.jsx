import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cloud, Loader2, Check, X } from 'lucide-react'
import api from '../services/api'

export default function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        await api.get(`/auth/verify/${token}`)
        setStatus('success')
        setMessage('Your email has been verified successfully! You can now sign in.')
      } catch (error) {
        setStatus('error')
        setMessage(error.response?.data?.error || 'Verification failed. The link may have expired.')
      }
    }

    if (token) {
      verifyEmail()
    } else {
      setStatus('error')
      setMessage('Invalid verification link.')
    }
  }, [token])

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
        </div>

        <div className="card p-8 text-center">
          {status === 'loading' && (
            <>
              <Loader2 className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" />
              <h2 className="text-2xl font-bold mb-2">Verifying...</h2>
              <p className="text-slate-400">Please wait while we verify your email.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-success">Email Verified!</h2>
              <p className="text-slate-400 mb-6">{message}</p>
              <Link to="/login" className="btn btn-primary">
                Sign In
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-error/20 flex items-center justify-center">
                <X className="w-8 h-8 text-error" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-error">Verification Failed</h2>
              <p className="text-slate-400 mb-6">{message}</p>
              <Link to="/register" className="btn btn-primary">
                Create New Account
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
