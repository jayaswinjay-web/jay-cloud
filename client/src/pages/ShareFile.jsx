import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cloud, Download, FileText, Image, Film, Music, File, Loader2, ExternalLink, AlertCircle } from 'lucide-react'
import api from '../services/api'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function getFileIcon(mimeType) {
  if (!mimeType) return File
  if (mimeType.startsWith('image/')) return Image
  if (mimeType.startsWith('video/')) return Film
  if (mimeType.startsWith('audio/')) return Music
  if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText
  return File
}

export default function ShareFile() {
  const { token } = useParams()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const response = await api.get(`/files/shared/${token}`)
        setFile(response.data.file)
      } catch (err) {
        setError(err.response?.data?.error || 'File not found or link expired')
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchFile()
    } else {
      setError('Invalid share link')
      setLoading(false)
    }
  }, [token])

  const handleDownload = async () => {
    if (!file) return
    
    setDownloading(true)
    try {
      const response = await api.get(`/files/shared/${token}/download`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', file.original_name)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError('Download failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
          <p className="text-slate-400">Loading file...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900 p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-error/20 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <h1 className="text-2xl font-bold mb-2">File Not Available</h1>
          <p className="text-slate-400 mb-6">{error}</p>
          <Link to="/" className="btn btn-primary">
            Go to JAY Cloud
          </Link>
        </motion.div>
      </div>
    )
  }

  const FileIcon = getFileIcon(file.mime_type)

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <header className="p-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <Cloud className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold">JAY<span className="text-primary">Cloud</span></span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 max-w-lg w-full text-center"
        >
          {/* File Icon */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <FileIcon className="w-12 h-12 text-primary" />
          </div>

          {/* File Info */}
          <h1 className="text-2xl font-bold mb-2 break-all">{file.original_name}</h1>
          <p className="text-slate-400 mb-6">
            {formatBytes(file.size)} • Shared on {formatDate(file.created_at)}
          </p>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn btn-primary w-full"
            >
              {downloading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download File
                </>
              )}
            </button>

            <a
              href="/"
              className="btn btn-secondary w-full"
            >
              <ExternalLink className="w-5 h-5" />
              Sign up for JAY Cloud
            </a>
          </div>

          {/* Info */}
          <p className="text-sm text-slate-500 mt-6">
            This file was shared via JAY Cloud secure file sharing
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-slate-500">
        <p>© 2024 JAY Cloud. All rights reserved.</p>
      </footer>
    </div>
  )
}
