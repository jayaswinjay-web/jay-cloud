import { useState, useEffect, useCallback, useRef } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Cloud, FolderOpen, Upload, Home, FileText, Image, Film, Music, File,
  Download, Trash2, Share2, MoreVertical, Search, Grid, List, ChevronRight,
  Plus, LogOut, User, X, Loader2, Check, AlertCircle, Link as LinkIcon,
  FolderPlus, Copy, ExternalLink, RefreshCw
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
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
    month: 'short',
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

export default function Dashboard() {
  const { user, logout, updateUser, approvalMessage, clearApprovalMessage } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [files, setFiles] = useState([])
  const [folders, setFolders] = useState([])
  const [currentFolder, setCurrentFolder] = useState(null)
  const [breadcrumbs, setBreadcrumbs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})
  const [viewMode, setViewMode] = useState('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFiles, setSelectedFiles] = useState([])
  const [contextMenu, setContextMenu] = useState(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showNewFolderModal, setShowNewFolderModal] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const fileInputRef = useRef(null)
  const contextMenuRef = useRef(null)

  useEffect(() => {
    if (approvalMessage) {
      alert(approvalMessage)
      clearApprovalMessage()
    }
  }, [approvalMessage, clearApprovalMessage])

  const fetchFiles = useCallback(async (folderId = null) => {
    try {
      setLoading(true)
      const [filesRes, foldersRes] = await Promise.all([
        api.get('/files', { params: { folder_id: folderId } }),
        api.get('/folders', { params: { parent_id: folderId } })
      ])
      setFiles(filesRes.data.files)
      setFolders(foldersRes.data.folders)
      setCurrentFolder(folderId)
    } catch (error) {
      console.error('Failed to fetch files:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchBreadcrumbs = async (folderId) => {
    if (!folderId) {
      setBreadcrumbs([{ id: null, name: 'My Files' }])
      return
    }

    try {
      const crumbs = [{ id: null, name: 'My Files' }]
      let currentId = folderId

      while (currentId) {
        const res = await api.get(`/folders/${currentId}`)
        crumbs.unshift({ id: currentId, name: res.data.folder.name })
        currentId = res.data.folder.parent_id
      }

      setBreadcrumbs(crumbs)
    } catch (error) {
      setBreadcrumbs([{ id: null, name: 'My Files' }])
    }
  }

  useEffect(() => {
    fetchFiles(null)
    fetchBreadcrumbs(null)
  }, [fetchFiles])

  useEffect(() => {
    const refreshUser = async () => {
      try {
        const response = await api.get('/auth/me')
        updateUser(response.data.user)
      } catch (error) {
        console.error('Failed to refresh user:', error)
      }
    }
    refreshUser()
    const interval = setInterval(refreshUser, 5000)
    return () => clearInterval(interval)
  }, [updateUser])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
        setContextMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleFileSelect = (file) => {
    if (selectedFiles.includes(file.id)) {
      setSelectedFiles(selectedFiles.filter(id => id !== file.id))
    } else {
      setSelectedFiles([...selectedFiles, file.id])
    }
  }

  const handleUpload = async (filesList) => {
    if (!filesList || filesList.length === 0) return

    setUploading(true)
    const newProgress = {}

    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i]
      newProgress[file.name] = { progress: 0, status: 'uploading' }
      setUploadProgress({ ...newProgress })

      try {
        const formData = new FormData()
        formData.append('file', file)

        await api.post(`/files/upload?folder_id=${currentFolder || ''}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            newProgress[file.name] = {
              progress: Math.round((e.loaded * 100) / e.total),
              status: 'uploading'
            }
            setUploadProgress({ ...newProgress })
          }
        })

        newProgress[file.name] = { progress: 100, status: 'success' }
        setUploadProgress({ ...newProgress })
      } catch (error) {
        newProgress[file.name] = {
          progress: 0,
          status: 'error',
          error: error.response?.data?.error || 'Upload failed'
        }
        setUploadProgress({ ...newProgress })
      }
    }

    setTimeout(async () => {
      setUploadProgress({})
      fetchFiles(currentFolder)
      const userRes = await api.get('/auth/me')
      updateUser(userRes.data.user)
    }, 1500)

    setUploading(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleUpload(e.dataTransfer.files)
  }

  const handleDeleteFile = async (fileId) => {
    try {
      await api.delete(`/files/${fileId}`)
      setFiles(files.filter(f => f.id !== fileId))
      setSelectedFiles(selectedFiles.filter(id => id !== fileId))
      const userRes = await api.get('/auth/me')
      updateUser(userRes.data.user)
    } catch (error) {
      console.error('Delete failed:', error)
    }
    setContextMenu(null)
  }

  const handleDeleteMultiple = async () => {
    for (const fileId of selectedFiles) {
      try {
        await api.delete(`/files/${fileId}`)
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
    setSelectedFiles([])
    fetchFiles(currentFolder)
    const userRes = await api.get('/auth/me')
    updateUser(userRes.data.user)
  }

  const handleCreateFolder = async (e) => {
    e.preventDefault()
    if (!newFolderName.trim()) return

    try {
      await api.post('/folders', {
        name: newFolderName,
        parent_id: currentFolder
      })
      setNewFolderName('')
      setShowNewFolderModal(false)
      fetchFiles(currentFolder)
    } catch (error) {
      console.error('Create folder failed:', error)
    }
  }

  const handleDeleteFolder = async (folderId) => {
    try {
      await api.delete(`/folders/${folderId}`)
      fetchFiles(currentFolder)
    } catch (error) {
      console.error('Delete folder failed:', error)
    }
    setContextMenu(null)
  }

  const handleDownloadFile = async (file) => {
    try {
      const response = await api.get(`/files/${file.id}/download`, {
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
    } catch (error) {
      console.error('Download failed:', error)
    }
    setContextMenu(null)
  }

  const handleShareFile = async (file) => {
    try {
      const res = await api.post(`/files/${file.id}/share`, { expires_in: 24 })
      navigator.clipboard.writeText(res.data.shareUrl)
      alert('Share link copied to clipboard!')
    } catch (error) {
      console.error('Share failed:', error)
    }
    setContextMenu(null)
  }

  const openFolder = async (folder) => {
    setSelectedFiles([])
    await fetchFiles(folder.id)
    await fetchBreadcrumbs(folder.id)
  }

  const navigateToBreadcrumb = async (folderId) => {
    setSelectedFiles([])
    await fetchFiles(folderId)
    await fetchBreadcrumbs(folderId)
  }

  const filteredFiles = files.filter(file =>
    file.original_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const storageUsedPercent = user ? (user.storage_used / user.storage_limit) * 100 : 0

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-dark-800 border-r border-dark-700 flex flex-col">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">JAY<span className="text-primary">Cloud</span></span>
          </Link>
        </div>

        <nav className="flex-1 px-4">
          <button
            onClick={() => { setSelectedFiles([]); fetchFiles(null); fetchBreadcrumbs(null) }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-colors ${
              !currentFolder ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-dark-700 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            My Files
          </button>

          <div className="mt-8 mb-4">
            <div className="flex items-center justify-between px-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Storage</p>
              <button
                onClick={async () => {
                  try {
                    const response = await api.get('/auth/me')
                    updateUser(response.data.user)
                    alert('Refreshed!')
                  } catch (error) {
                    console.error('Refresh failed:', error)
                  }
                }}
                className="p-1 hover:bg-dark-700 rounded text-slate-500 hover:text-white"
                title="Refresh user data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 mt-2">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">{formatBytes(user?.storage_used || 0)}</span>
                <span className="text-slate-400">{formatBytes(user?.storage_limit || 0)}</span>
              </div>
              <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    storageUsedPercent > 90 ? 'bg-error' :
                    storageUsedPercent > 70 ? 'bg-warning' : 'bg-success'
                  }`}
                  style={{ width: `${Math.min(storageUsedPercent, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {storageUsedPercent.toFixed(1)}% used
              </p>
            </div>
          </div>

          {user?.tier === 'free' && (
            <button
              onClick={async () => {
                if (confirm('Request premium tier? You will get more storage (₹10/GB/month).')) {
                  try {
                    await api.post('/auth/request-paid')
                    alert('Premium request submitted! Admin will review it shortly.')
                    window.location.reload()
                  } catch (error) {
                    alert(error.response?.data?.error || 'Failed to request premium')
                  }
                }
              }}
              className="w-full mx-4 mb-4 px-4 py-3 bg-gradient-to-r from-secondary to-primary text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <span>Upgrade to Premium</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {user?.tier === 'paid' && (
            <div className="mx-4 mb-4 px-4 py-3 bg-gradient-to-r from-secondary/20 to-primary/20 border border-secondary/30 rounded-xl">
              <p className="text-sm font-medium text-secondary">Premium Account</p>
              <p className="text-xs text-slate-400">₹10/GB/month</p>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-dark-700">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.name}</p>
              <p className="text-sm text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-dark-700 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-dark-800/80 backdrop-blur-xl border-b border-dark-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              {/* Breadcrumbs */}
              <nav className="flex items-center gap-2 text-sm">
                {breadcrumbs.map((crumb, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {i > 0 && <ChevronRight className="w-4 h-4 text-slate-500" />}
                    <button
                      onClick={() => navigateToBreadcrumb(crumb.id)}
                      className={`hover:text-white transition-colors ${
                        i === breadcrumbs.length - 1 ? 'text-white font-medium' : 'text-slate-400'
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </div>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search files..."
                  className="input pl-10 w-64"
                />
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-dark-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-dark-600 text-white' : 'text-slate-400'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-dark-600 text-white' : 'text-slate-400'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Actions */}
              <button
                onClick={() => setShowNewFolderModal(true)}
                className="btn btn-secondary"
              >
                <FolderPlus className="w-4 h-4" />
                New Folder
              </button>
              <button
                onClick={() => setShowUploadModal(true)}
                className="btn btn-primary"
              >
                <Upload className="w-4 h-4" />
                Upload
              </button>
            </div>
          </div>
        </header>

        {/* File Grid/List */}
        <div
          className="flex-1 overflow-auto p-6"
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {dragOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-2xl flex items-center justify-center z-50 pointer-events-none"
            >
              <div className="text-center">
                <Upload className="w-16 h-16 mx-auto mb-4 text-primary animate-bounce" />
                <p className="text-xl font-medium">Drop files to upload</p>
              </div>
            </motion.div>
          )}

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <>
              {/* Folders */}
              {filteredFolders.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-lg font-medium text-slate-400 mb-4">Folders</h2>
                  <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4' : 'space-y-2'}>
                    {filteredFolders.map(folder => (
                      <div
                        key={folder.id}
                        onClick={() => openFolder(folder)}
                        className={viewMode === 'grid' ? 'folder-card group' : 'flex items-center gap-4 p-4 bg-dark-800/60 rounded-xl border border-dark-700/50 hover:border-secondary/50 cursor-pointer'}
                      >
                        <FolderOpen className={`${viewMode === 'grid' ? 'w-12 h-12' : 'w-8 h-8'} text-secondary flex-shrink-0`} />
                        <div className={viewMode === 'grid' ? 'mt-3' : 'flex-1 min-w-0'}>
                          <p className="font-medium truncate">{folder.name}</p>
                          {viewMode === 'list' && (
                            <p className="text-sm text-slate-500">{formatDate(folder.created_at)}</p>
                          )}
                        </div>
                        {viewMode === 'grid' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'folder', item: folder }) }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-dark-600 rounded"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Files */}
              {filteredFiles.length > 0 && (
                <div>
                  <h2 className="text-lg font-medium text-slate-400 mb-4">Files</h2>
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {filteredFiles.map(file => {
                        const FileIcon = getFileIcon(file.mime_type)
                        return (
                          <div
                            key={file.id}
                            onClick={() => handleFileSelect(file)}
                            className={`file-card group relative ${selectedFiles.includes(file.id) ? 'ring-2 ring-primary' : ''}`}
                          >
                            <div className="aspect-square rounded-lg bg-dark-700 flex items-center justify-center mb-3">
                              <FileIcon className="w-12 h-12 text-slate-400" />
                            </div>
                            <p className="font-medium text-sm truncate">{file.original_name}</p>
                            <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1">
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDownloadFile(file) }}
                                className="p-1 bg-dark-700 hover:bg-dark-600 rounded"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'file', item: file }) }}
                                className="p-1 bg-dark-700 hover:bg-dark-600 rounded"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredFiles.map(file => {
                        const FileIcon = getFileIcon(file.mime_type)
                        return (
                          <div
                            key={file.id}
                            onClick={() => handleFileSelect(file)}
                            className={`flex items-center gap-4 p-4 bg-dark-800/60 rounded-xl border border-dark-700/50 hover:border-primary/50 cursor-pointer ${selectedFiles.includes(file.id) ? 'ring-2 ring-primary' : ''}`}
                          >
                            <FileIcon className="w-8 h-8 text-slate-400 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{file.original_name}</p>
                              <p className="text-sm text-slate-500">{file.mime_type || 'Unknown type'}</p>
                            </div>
                            <p className="text-sm text-slate-400">{formatBytes(file.size)}</p>
                            <p className="text-sm text-slate-500 w-32">{formatDate(file.created_at)}</p>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDownloadFile(file) }}
                                className="p-2 hover:bg-dark-700 rounded-lg"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, type: 'file', item: file }) }}
                                className="p-2 hover:bg-dark-700 rounded-lg"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Empty State */}
              {filteredFiles.length === 0 && filteredFolders.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="w-24 h-24 rounded-full bg-dark-800 flex items-center justify-center mb-6">
                    <Cloud className="w-12 h-12 text-slate-600" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">No files yet</h3>
                  <p className="text-slate-400 mb-6">Drop files here or click upload to get started</p>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="btn btn-primary"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Files
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="card p-8 max-w-lg w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Upload Files</h2>
                <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-dark-700 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleUpload(e.dataTransfer.files); setShowUploadModal(false) }}
                className="border-2 border-dashed border-dark-600 rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-slate-500" />
                <p className="font-medium mb-2">Click or drag files here</p>
                <p className="text-sm text-slate-500">Maximum file size: 500 MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={(e) => { handleUpload(e.target.files); setShowUploadModal(false) }}
                  className="hidden"
                />
              </div>

              {Object.keys(uploadProgress).length > 0 && (
                <div className="mt-6 space-y-3">
                  {Object.entries(uploadProgress).map(([name, progress]) => (
                    <div key={name} className="bg-dark-700 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium truncate">{name}</p>
                        {progress.status === 'success' && <Check className="w-4 h-4 text-success" />}
                        {progress.status === 'error' && <AlertCircle className="w-4 h-4 text-error" />}
                        {progress.status === 'uploading' && <span className="text-sm text-slate-400">{progress.progress}%</span>}
                      </div>
                      <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            progress.status === 'error' ? 'bg-error' :
                            progress.status === 'success' ? 'bg-success' : 'bg-primary'
                          }`}
                          style={{ width: `${progress.progress}%` }}
                        ></div>
                      </div>
                      {progress.error && <p className="text-xs text-error mt-1">{progress.error}</p>}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Folder Modal */}
      <AnimatePresence>
        {showNewFolderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowNewFolderModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="card p-8 max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Create New Folder</h2>
                <button onClick={() => setShowNewFolderModal(false)} className="p-2 hover:bg-dark-700 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateFolder}>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name"
                  className="input mb-6"
                  autoFocus
                />
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowNewFolderModal(false)} className="btn btn-secondary flex-1">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary flex-1">
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setContextMenu(null)}
            />
            <motion.div
              ref={contextMenuRef}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{ top: contextMenu.y, left: contextMenu.x }}
              className="fixed z-50 bg-dark-800 border border-dark-700 rounded-xl shadow-xl py-2 min-w-[180px]"
            >
              {contextMenu.type === 'file' && (
                <>
                  <button
                    onClick={() => handleDownloadFile(contextMenu.item)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button
                    onClick={() => handleShareFile(contextMenu.item)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                  <hr className="my-2 border-dark-700" />
                  <button
                    onClick={() => handleDeleteFile(contextMenu.item.id)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left text-error"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </>
              )}
              {contextMenu.type === 'folder' && (
                <>
                  <button
                    onClick={() => { openFolder(contextMenu.item); setContextMenu(null) }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left"
                  >
                    <FolderOpen className="w-4 h-4" />
                    Open
                  </button>
                  <hr className="my-2 border-dark-700" />
                  <button
                    onClick={() => handleDeleteFolder(contextMenu.item.id)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left text-error"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
