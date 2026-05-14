import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Cloud, Users, FileText, HardDrive, TrendingUp, TrendingDown,
  Check, X, AlertCircle, Loader2, LogOut, Home, Search,
  ChevronLeft, ChevronRight, Eye, Trash2, Edit2, Shield,
  Mail, Calendar, Database, RefreshCw, Crown, ArrowDown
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
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 })
  const [filters, setFilters] = useState({ status: '', tier: '', search: '' })
  const [selectedUser, setSelectedUser] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    fetchStats()
    if (activeTab === 'users') fetchUsers()
    if (activeTab === 'files') fetchFiles()
  }, [activeTab, filters, pagination.page])

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      }
      const res = await api.get('/users', { params })
      setUsers(res.data.users)
      setPagination(res.data.pagination)
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchFiles = async () => {
    try {
      setLoading(true)
      const res = await api.get('/admin/files', { params: { page: 1, limit: 50 } })
      setFiles(res.data.files)
    } catch (error) {
      console.error('Failed to fetch files:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveUser = async (userId, tier = 'free') => {
    setActionLoading(userId)
    try {
      const res = await api.put(`/users/${userId}/approve`, { tier })
      alert(`User approved successfully as ${tier === 'paid' ? 'Premium' : 'Free'} tier!`)
      setUsers(prevUsers => prevUsers.map(u => 
        u.id === userId ? { ...u, status: 'active', tier } : u
      ))
      fetchStats()
    } catch (error) {
      console.error('Failed to approve user:', error)
      alert(`Failed to approve user: ${error.response?.data?.error || error.message}`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectUser = async (userId) => {
    setActionLoading(userId)
    try {
      await api.put(`/users/${userId}/reject`)
      fetchUsers()
      fetchStats()
    } catch (error) {
      console.error('Failed to reject user:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return
    
    setActionLoading(userId)
    try {
      await api.delete(`/users/${userId}`)
      fetchUsers()
      fetchStats()
    } catch (error) {
      console.error('Failed to delete user:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpdateStorage = async (userId, storageLimit) => {
    try {
      await api.put(`/users/${userId}/storage`, { storage_limit: storageLimit })
      fetchUsers()
    } catch (error) {
      console.error('Failed to update storage:', error)
    }
  }

  const handleMakeAdmin = async (userId) => {
    if (!confirm('Are you sure you want to make this user an admin?')) return
    
    setActionLoading(userId)
    try {
      await api.put(`/users/${userId}`, { role: 'admin' })
      fetchUsers()
      fetchStats()
      alert('User promoted to admin successfully!')
    } catch (error) {
      console.error('Failed to make admin:', error)
      alert(error.response?.data?.error || 'Failed to make admin')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDowngradeToFree = async (userId) => {
    if (!confirm('Are you sure you want to downgrade this user to Free tier?')) return
    
    setActionLoading(userId)
    try {
      await api.put(`/users/${userId}/downgrade`)
      fetchUsers()
      fetchStats()
      alert('User downgraded to Free tier successfully!')
    } catch (error) {
      console.error('Failed to downgrade:', error)
      alert(error.response?.data?.error || 'Failed to downgrade user')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-dark-800 border-b border-dark-700 z-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-6 h-6 text-primary" />
            <span className="text-lg font-bold">JAY<span className="text-primary">Cloud</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 bg-dark-700 px-2 py-1 rounded">Admin</span>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-dark-700 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`fixed md:static inset-0 z-40 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out w-64 bg-dark-800 border-r border-dark-700 flex flex-col pt-16 md:pt-0`}>
        <div className="p-4 md:p-6">
          <Link to="/" className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-primary hidden md:block" />
            <span className="text-xl font-bold hidden md:block">JAY<span className="text-primary">Cloud</span></span>
          </Link>
        </div>

        <div className="px-4 mb-4">
          <p className="px-4 text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Admin Panel</p>
        </div>

        <nav className="flex-1 px-4">
          {[
            { id: 'dashboard', icon: Home, label: 'Dashboard' },
            { id: 'users', icon: Users, label: 'Users' },
            { id: 'files', icon: FileText, label: 'Files' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id)
                setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-colors ${
                activeTab === item.id ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-dark-700 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-dark-700">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-error to-warning flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Shield className="w-3 h-3" /> Admin
              </p>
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

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto pt-16 md:pt-0">
        <div className="p-4 md:p-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <button
                  onClick={() => fetchStats()}
                  className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
              </div>
              
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : (
                <>
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                          <Users className="w-6 h-6 text-primary" />
                        </div>
                        <TrendingUp className="w-5 h-5 text-success" />
                      </div>
                      <p className="text-3xl font-bold">{stats?.stats?.users?.total || 0}</p>
                      <p className="text-slate-400">Total Users</p>
                    </div>

                    <div className="card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
                          <AlertCircle className="w-6 h-6 text-warning" />
                        </div>
                        <TrendingUp className="w-5 h-5 text-warning" />
                      </div>
                      <p className="text-3xl font-bold">{stats?.stats?.users?.pending || 0}</p>
                      <p className="text-slate-400">Pending Approvals</p>
                    </div>

                    <div className="card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
                          <HardDrive className="w-6 h-6 text-success" />
                        </div>
                        <TrendingDown className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-3xl font-bold">{formatBytes(stats?.stats?.storage?.used || 0)}</p>
                      <p className="text-slate-400">Storage Used</p>
                    </div>

                    <div className="card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                          <FileText className="w-6 h-6 text-secondary" />
                        </div>
                        <TrendingUp className="w-5 h-5 text-success" />
                      </div>
                      <p className="text-3xl font-bold">{stats?.stats?.files?.total || 0}</p>
                      <p className="text-slate-400">Total Files</p>
                    </div>
                  </div>

                  {/* Storage Breakdown */}
                  <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    <div className="card p-6">
                      <h2 className="text-xl font-bold mb-4">Storage by Tier</h2>
                      <div className="space-y-4">
                        {stats?.storageByTier?.map((tier, i) => (
                          <div key={i}>
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">{tier.tier === 'paid' ? 'Premium' : 'Free'} Users</span>
                              <span className="text-slate-400">{tier.count} users</span>
                            </div>
                            <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${tier.tier === 'paid' ? 'bg-secondary' : 'bg-primary'}`}
                                style={{ width: `${(tier.used / (stats?.stats?.storage?.used || 1)) * 100}%` }}
                              ></div>
                            </div>
                            <p className="text-sm text-slate-500 mt-1">{formatBytes(tier.used || 0)} used</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="card p-6">
                      <h2 className="text-xl font-bold mb-4">Storage by User</h2>
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {stats?.storageByUser?.length > 0 ? (
                          stats.storageByUser.map((user, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                                  {user.name?.charAt(0)?.toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium">{user.name}</p>
                                  <p className="text-sm text-slate-500">{user.email}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">{formatBytes(user.storage_used)}</p>
                                <p className="text-xs text-slate-500">
                                  {user.tier === 'paid' ? 'Premium' : 'Free'}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-500 text-center py-4">No storage used yet</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recent Users */}
                  <div className="card p-6 mb-8">
                    <h2 className="text-xl font-bold mb-4">Recent Users</h2>
                    <div className="space-y-3">
                      {stats?.recentUsers?.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                              {user.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-slate-500">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.status === 'active' ? 'bg-success/20 text-success' :
                              user.status === 'pending' ? 'bg-warning/20 text-warning' :
                              'bg-error/20 text-error'
                            }`}>
                              {user.status}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.tier === 'paid' ? 'bg-secondary/20 text-secondary' : 'bg-dark-600 text-slate-400'
                            }`}>
                              {user.tier === 'paid' ? 'Premium' : 'Free'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">User Management</h1>
                
                <div className="flex items-center gap-4">
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="input py-2"
                  >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                  
                  <select
                    value={filters.tier}
                    onChange={(e) => setFilters({ ...filters, tier: e.target.value })}
                    className="input py-2"
                  >
                    <option value="">All Tiers</option>
                    <option value="free">Free</option>
                    <option value="paid">Premium</option>
                  </select>
                </div>
              </div>

              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-dark-700/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">User</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Status</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Tier</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Storage</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Joined</th>
                        <th className="px-6 py-4 text-right text-sm font-medium text-slate-400">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-700">
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center">
                            <Loader2 className="w-8 h-8 mx-auto text-primary animate-spin" />
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                            No users found
                          </td>
                        </tr>
                      ) : (
                        users.map(u => (
                          <tr key={u.id} className="hover:bg-dark-700/30">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                                  {u.name?.charAt(0)?.toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium">{u.name}</p>
                                  <p className="text-sm text-slate-500">{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                u.status === 'active' ? 'bg-success/20 text-success' :
                                u.status === 'pending' ? 'bg-warning/20 text-warning' :
                                'bg-error/20 text-error'
                              }`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                u.tier === 'paid' ? 'bg-secondary/20 text-secondary' :
                                'bg-dark-600 text-slate-400'
                              }`}>
                                {u.tier === 'paid' ? 'Premium' : 'Free'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm">
                                <p>{formatBytes(u.storage_used)} / {formatBytes(u.storage_limit)}</p>
                                <div className="w-24 h-1.5 bg-dark-700 rounded-full mt-1 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${(u.storage_used / u.storage_limit) > 0.9 ? 'bg-error' : 'bg-primary'}`}
                                    style={{ width: `${(u.storage_used / u.storage_limit) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-400">
                              {formatDate(u.created_at)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-end gap-2">
                                {u.status === 'pending' && (
                                  <>
                                    <button
                                      onClick={() => handleApproveUser(u.id, 'free')}
                                      disabled={actionLoading === u.id}
                                      className="p-2 hover:bg-success/20 rounded-lg text-success"
                                      title="Approve Free"
                                    >
                                      {actionLoading === u.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <Check className="w-4 h-4" />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => handleApproveUser(u.id, 'paid')}
                                      disabled={actionLoading === u.id}
                                      className="p-2 hover:bg-secondary/20 rounded-lg text-secondary"
                                      title="Approve Premium"
                                    >
                                      <Shield className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleRejectUser(u.id)}
                                      disabled={actionLoading === u.id}
                                      className="p-2 hover:bg-error/20 rounded-lg text-error"
                                      title="Reject"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                                {u.status === 'active' && u.tier === 'free' && (
                                  <button
                                    onClick={() => handleApproveUser(u.id, 'paid')}
                                    disabled={actionLoading === u.id}
                                    className="p-2 hover:bg-secondary/20 rounded-lg text-secondary"
                                    title="Upgrade to Premium"
                                  >
                                    <Shield className="w-4 h-4" />
                                  </button>
                                )}
                                {u.status === 'active' && u.tier === 'paid' && (
                                  <button
                                    onClick={() => handleDowngradeToFree(u.id)}
                                    disabled={actionLoading === u.id}
                                    className="p-2 hover:bg-warning/20 rounded-lg text-warning"
                                    title="Downgrade to Free"
                                  >
                                    <ArrowDown className="w-4 h-4" />
                                  </button>
                                )}
                                {u.role !== 'admin' && (
                                  <button
                                    onClick={() => handleMakeAdmin(u.id)}
                                    disabled={actionLoading === u.id}
                                    className="p-2 hover:bg-warning/20 rounded-lg text-warning"
                                    title="Make Admin"
                                  >
                                    <Crown className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  disabled={actionLoading === u.id}
                                  className="p-2 hover:bg-error/20 rounded-lg text-error"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t border-dark-700">
                    <p className="text-sm text-slate-400">
                      Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                        disabled={pagination.page === 1}
                        className="p-2 hover:bg-dark-700 rounded-lg disabled:opacity-50"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="px-3 py-1 bg-dark-700 rounded-lg">{pagination.page} / {pagination.pages}</span>
                      <button
                        onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                        disabled={pagination.page === pagination.pages}
                        className="p-2 hover:bg-dark-700 rounded-lg disabled:opacity-50"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Files Tab */}
          {activeTab === 'files' && (
            <>
              <h1 className="text-3xl font-bold mb-8">All Files</h1>
              
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-dark-700/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">File</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Owner</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Size</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-slate-400">Uploaded</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-700">
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center">
                            <Loader2 className="w-8 h-8 mx-auto text-primary animate-spin" />
                          </td>
                        </tr>
                      ) : files.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                            No files found
                          </td>
                        </tr>
                      ) : (
                        files.map(file => (
                          <tr key={file.id} className="hover:bg-dark-700/30">
                            <td className="px-6 py-4">
                              <p className="font-medium">{file.original_name}</p>
                              <p className="text-sm text-slate-500">{file.mime_type || 'Unknown type'}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p>{file.user_name}</p>
                              <p className="text-sm text-slate-500">{file.user_email}</p>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              {formatBytes(file.size)}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-400">
                              {formatDate(file.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
