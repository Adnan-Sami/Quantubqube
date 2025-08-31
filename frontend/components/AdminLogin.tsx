'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Lock, 
  Users, 
  Globe, 
  Plus, 
  Edit, 
  Trash2,
  Save,
  X,
  Crown,
  User,
  Target,
  Loader,
  MessageSquare,
  Eye,
  EyeOff
} from 'lucide-react'
import { Site, PanelMember, MonthlyData, Message } from '@/types'
import { apiClient } from '@/lib/api'
import MonthlyDataForm from './MonthlyDataForm'

interface AdminLoginProps {
  onBack: () => void
  onDataUpdate?: () => void
}

export default function AdminLogin({ onBack, onDataUpdate }: AdminLoginProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [activeTab, setActiveTab] = useState<'sites' | 'panels' | 'monthly' | 'messages'>('sites')
  const [editingItem, setEditingItem] = useState<Site | PanelMember | Message | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Data from API
  const [sites, setSites] = useState<Site[]>([])
  const [panelMembers, setPanelMembers] = useState<PanelMember[]>([])
  const [messages, setMessages] = useState<Message[]>([])

  // Fetch data when logged in
  useEffect(() => {
    if (isLoggedIn) {
      fetchData()
    }
  }, [isLoggedIn])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [sitesResponse, panelResponse, messagesResponse] = await Promise.all([
        apiClient.getSites(),
        apiClient.getPanelMembers(),
        apiClient.getAllMessages()
      ])
      
      if (sitesResponse.success) {
        setSites(sitesResponse.data || [])
      }
      
      if (panelResponse.success) {
        setPanelMembers(panelResponse.data || [])
      }
      
      if (messagesResponse.success) {
        setMessages(messagesResponse.data || [])
      }
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      const response = await apiClient.login(username, password)
      if (response.success && response.data?.token) {
        apiClient.setToken(response.data.token)
        setIsLoggedIn(true)
      }
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSite = async (site: Site) => {
    try {
      setLoading(true)
      let response
      
      if (isAddingNew) {
        response = await apiClient.createSite({
          name: site.name,
          url: site.url,
          countries: site.countries,
          carriers: site.carriers,
          messages: site.messages,
          is_active: site.is_active ?? true,
          priority: site.priority
        })
      } else {
        response = await apiClient.updateSite(site.id, {
          name: site.name,
          url: site.url,
          countries: site.countries,
          carriers: site.carriers,
          messages: site.messages,
          is_active: site.is_active ?? true,
          priority: site.priority
        })
      }
      
      if (response.success) {
        await fetchData() // Refresh data
        setIsAddingNew(false)
        setEditingItem(null)
        onDataUpdate?.() // Notify parent to refresh
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save site')
    } finally {
      setLoading(false)
    }
  }

  const handleSavePanel = async (panel: PanelMember, photoFile?: File) => {
    try {
      setLoading(true)
      let response
      
      if (isAddingNew) {
        if (photoFile) {
          // Create with photo upload
          const formData = new FormData()
          formData.append('name', panel.name)
          formData.append('role', panel.role)
          formData.append('photo', photoFile)
          
          const url = `http://localhost:5000/api/panels`
          const headers: Record<string, string> = {}
          const token = apiClient.getToken()
          if (token) {
            headers.Authorization = `Bearer ${token}`
          }
          
          const uploadResponse = await fetch(url, {
            method: 'POST',
            headers,
            body: formData,
          })
          
          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json()
            throw new Error(errorData.error || 'Failed to create panel member')
          }
          
          response = await uploadResponse.json()
        } else {
          response = await apiClient.createPanelMember({
            name: panel.name,
            role: panel.role,
            photo: panel.photo
          })
        }
      } else {
        if (photoFile) {
          // Update with photo upload
          const formData = new FormData()
          formData.append('name', panel.name)
          formData.append('role', panel.role)
          formData.append('photo', photoFile)
          
          const url = `http://localhost:5000/api/panels/${panel.id}`
          const headers: Record<string, string> = {}
          const token = apiClient.getToken()
          if (token) {
            headers.Authorization = `Bearer ${token}`
          }
          
          const uploadResponse = await fetch(url, {
            method: 'PUT',
            headers,
            body: formData,
          })
          
          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json()
            throw new Error(errorData.error || 'Failed to update panel member')
          }
          
          response = await uploadResponse.json()
        } else {
          response = await apiClient.updatePanelMember(panel.id, {
            name: panel.name,
            role: panel.role,
            photo: panel.photo
          })
        }
      }
      
      if (response.success) {
        await fetchData() // Refresh data
        setIsAddingNew(false)
        setEditingItem(null)
        onDataUpdate?.() // Notify parent to refresh
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save panel member')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (type: 'site' | 'panel' | 'message', id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) {
      return
    }
    
    try {
      setLoading(true)
      
      if (type === 'site') {
        await apiClient.deleteSite(id)
      } else if (type === 'panel') {
        await apiClient.deletePanelMember(id)
      } else if (type === 'message') {
        await apiClient.deleteMessage(id)
      }
      
      await fetchData() // Refresh data
      onDataUpdate?.() // Notify parent to refresh
    } catch (err: any) {
      setError(err.message || 'Failed to delete item')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveMessage = async (message: Message) => {
    try {
      setLoading(true)
      let response
      
      if (isAddingNew) {
        response = await apiClient.createMessage({
          title: message.title,
          content: message.content,
          type: message.type,
          priority: message.priority,
          is_active: message.is_active
        })
      } else {
        response = await apiClient.updateMessage(message.id, {
          title: message.title,
          content: message.content,
          type: message.type,
          priority: message.priority,
          is_active: message.is_active
        })
      }
      
      if (response.success) {
        await fetchData() // Refresh data
        setIsAddingNew(false)
        setEditingItem(null)
        onDataUpdate?.() // Notify parent to refresh
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save message')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleMessage = async (id: number) => {
    try {
      setLoading(true)
      await apiClient.toggleMessage(id)
      await fetchData() // Refresh data
      onDataUpdate?.() // Notify parent to refresh
    } catch (err: any) {
      setError(err.message || 'Failed to toggle message')
    } finally {
      setLoading(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4"
      >
        <div className="card p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
            <p className="text-gray-600 mt-2">Access the admin panel</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Enter username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Enter password"
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Login
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onBack}
              className="text-primary-600 hover:text-primary-700 font-medium flex items-center justify-center space-x-2 mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
          </div>

          <div className="mt-4 text-center text-xs text-gray-500">
            Demo credentials: admin / admin123
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-soft border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <button
                onClick={onBack}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            </div>
            <div className="text-sm text-gray-500">
              Logged in as: {username}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
          <button
            onClick={() => {
              setActiveTab('sites')
              setEditingItem(null)
              setIsAddingNew(false)
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'sites'
                ? 'bg-white text-primary-700 shadow-soft'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Globe className="w-4 h-4 inline mr-2" />
            Sites
          </button>
          <button
            onClick={() => {
              setActiveTab('panels')
              setEditingItem(null)
              setIsAddingNew(false)
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'panels'
                ? 'bg-white text-primary-700 shadow-soft'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Panel Members
          </button>
          <button
            onClick={() => {
              setActiveTab('monthly')
              setEditingItem(null)
              setIsAddingNew(false)
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'monthly'
                ? 'bg-white text-primary-700 shadow-soft'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Target className="w-4 h-4 inline mr-2" />
            Monthly Details
          </button>
          <button
            onClick={() => {
              setActiveTab('messages')
              setEditingItem(null)
              setIsAddingNew(false)
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'messages'
                ? 'bg-white text-primary-700 shadow-soft'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-4 h-4 inline mr-2" />
            Messages
          </button>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'sites' ? (
            <motion.div
              key="sites"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Manage Sites</h2>
                <button
                  onClick={() => {
                    setIsAddingNew(true)
                    setEditingItem({
                      id: 0,
                      name: '',
                      url: '',
                      countries: [],
                      carriers: [],
                      messages: 0,
                      is_active: true,
                      priority: 'medium'
                    })
                  }}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Site</span>
                </button>
              </div>

              <div className="grid gap-4">
                {sites.map((site) => (
                  <div key={site.id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-2">{site.name}</h3>
                        <p className="text-sm text-gray-600">{site.url}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {site.countries.map((country, index) => (
                            <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                              {country}
                            </span>
                          ))}
                        </div>
                        {/* Recent Message Display */}
                        {site.recentMessage ? (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <MessageSquare className="w-4 h-4 text-gray-600" />
                              <span className="text-sm font-medium text-gray-700">Latest Message:</span>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{site.recentMessage}</p>
                          </div>
                        ) : (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <MessageSquare className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-500">{site.messages || 0} messages</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex flex-col gap-2 items-end">
                          <span className={`px-3 py-1 text-xs font-medium rounded-full text-center min-w-[70px] ${
                            site.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {site.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <span className={`px-3 py-1 text-xs font-medium rounded-full text-center min-w-[70px] ${
                            site.priority === 'high' ? 'bg-red-100 text-red-800' :
                            site.priority === 'low' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {(site.priority || 'medium').charAt(0).toUpperCase() + (site.priority || 'medium').slice(1)} 
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setEditingItem(site)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete('site', site.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : activeTab === 'panels' ? (
            <motion.div
              key="panels"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Manage Panel Members</h2>
                <button
                  onClick={() => {
                    setIsAddingNew(true)
                    setEditingItem({
                      id: 0,
                      name: '',
                      role: 'Lead Generator',
                      photo: '',
                      monthlyData: []
                    })
                  }}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Member</span>
                </button>
              </div>

              <div className="grid gap-4">
                {panelMembers.map((member) => (
                  <div key={member.id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            {member.photo && !member.photo.includes('placeholder') && !member.photo.includes('/api/placeholder') ? (
                              <img
                                src={`http://localhost:5000${member.photo}`}
                                alt={member.name}
                                className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                                onLoad={(e) => {
                                  // Image loaded successfully, hide fallback
                                  console.log(`✅ Admin: Image loaded successfully: ${member.name} - ${member.photo}`);
                                  const target = e.target as HTMLImageElement;
                                  const fallback = target.nextElementSibling as HTMLElement;
                                  if (fallback) fallback.style.display = 'none';
                                }}
                                onError={(e) => {
                                  // Fallback to initials if image fails to load
                                  console.log(`❌ Admin: Image failed to load: ${member.name} - ${member.photo}`);
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const fallback = target.nextElementSibling as HTMLElement;
                                  if (fallback) fallback.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div 
                              className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center"
                              style={{ display: member.photo && !member.photo.includes('placeholder') && !member.photo.includes('/api/placeholder') ? 'none' : 'flex' }}
                            >
                              <span className="text-primary-700 font-semibold text-sm">
                                {member.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{member.name}</h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              member.role === 'Leader' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                              member.role === 'Sub Leader' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              'bg-green-50 text-green-700 border-green-200'
                            }`}>
                              {member.role}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingItem(member)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete('panel', member.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : activeTab === 'monthly' ? (
            <motion.div
              key="monthly"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Monthly Details Management</h2>
              </div>

              {/* Member Selection */}
              <div className="card p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Panel Member</label>
                <select 
                  className="input-field"
                  onChange={(e) => {
                    const selectedMember = panelMembers.find(m => m.id === parseInt(e.target.value))
                    if (selectedMember) {
                      setEditingItem(selectedMember)
                    }
                  }}
                >
                  <option value="">Choose a panel member...</option>
                  {panelMembers.map(member => (
                    <option key={member.id} value={member.id}>{member.name} ({member.role})</option>
                  ))}
                </select>
              </div>

              {/* Monthly Data for Selected Member */}
              {editingItem && 'role' in editingItem && (
                <div className="card p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="relative">
                      {editingItem.photo && !editingItem.photo.includes('placeholder') && !editingItem.photo.includes('/api/placeholder') ? (
                        <img
                          src={`http://localhost:5000${editingItem.photo}`}
                          alt={editingItem.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
                          <span className="text-primary-700 font-semibold text-sm">
                            {editingItem.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{editingItem.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        editingItem.role === 'Leader' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        editingItem.role === 'Sub Leader' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-green-50 text-green-700 border-green-200'
                      }`}>
                        {editingItem.role}
                      </span>
                    </div>
                  </div>

                  {/* Add Monthly Record Form */}
                  <MonthlyDataForm 
                    memberId={editingItem.id} 
                    onSave={async (monthlyData) => {
                      try {
                        const response = await apiClient.createMonthlyData(editingItem.id, monthlyData)
                        if (response.success) {
                          fetchData() // Refresh data
                          setError(null)
                        }
                      } catch (err: any) {
                        setError(err.message || 'Failed to save monthly data')
                      }
                    }}
                  />

                  {/* Existing Monthly Records */}
                  {editingItem.monthlyData && editingItem.monthlyData.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-md font-medium text-gray-900 mb-3">Existing Records</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Payout</th>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total Paid</th>
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Pay Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {editingItem.monthlyData.map((record, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="px-3 py-2 font-medium">{record.month}</td>
                                <td className="px-3 py-2">{record.datesWorked}</td>
                                <td className="px-3 py-2">{record.workingHours}</td>
                                <td className="px-3 py-2">৳{record.payout}</td>
                                <td className="px-3 py-2">৳{record.totalPaid}</td>
                                <td className="px-3 py-2">{new Date(record.payDate).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'messages' ? (
            <motion.div
              key="messages"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Manage Messages</h2>
                <button
                  onClick={() => {
                    setIsAddingNew(true)
                    setEditingItem({
                      id: 0,
                      title: '',
                      content: '',
                      type: 'general',
                      is_active: true,
                      priority: 1,
                      created_by: 0,
                      created_at: '',
                      updated_at: ''
                    } as Message)
                  }}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Message</span>
                </button>
              </div>

              <div className="grid gap-4">
                {messages.map((message) => (
                  <div key={message.id} className="card p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{message.title}</h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            message.type === 'announcement' ? 'bg-blue-100 text-blue-800' :
                            message.type === 'alert' ? 'bg-red-100 text-red-800' :
                            message.type === 'info' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {message.type}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            message.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {message.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <span className="text-xs text-gray-500">Priority: {message.priority}</span>
                        </div>
                        <p className="text-gray-600 mb-2 line-clamp-3">{message.content}</p>
                        <div className="text-xs text-gray-500">
                          Created: {new Date(message.created_at).toLocaleDateString()} by {message.created_by_username}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleToggleMessage(message.id)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors duration-200"
                          title={message.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {message.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => {
                            setIsAddingNew(false)
                            setEditingItem(message)
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete('message', message.id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>No messages yet. Create your first message to get started!</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingItem && activeTab !== 'monthly' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isAddingNew ? 'Add New' : 'Edit'} {
                    activeTab === 'sites' ? 'Site' : 
                    activeTab === 'panels' ? 'Panel Member' : 
                    activeTab === 'messages' ? 'Message' : 
                    'Item'
                  }
                </h3>
                <button
                  onClick={() => {
                    setEditingItem(null)
                    setIsAddingNew(false)
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {activeTab === 'sites' ? (
                <SiteEditForm
                  site={editingItem as Site}
                  onSave={handleSaveSite}
                  onCancel={() => {
                    setEditingItem(null)
                    setIsAddingNew(false)
                  }}
                />
              ) : activeTab === 'panels' ? (
                <PanelEditForm
                  panel={editingItem as PanelMember}
                  onSave={handleSavePanel}
                  onCancel={() => {
                    setEditingItem(null)
                    setIsAddingNew(false)
                  }}
                />
              ) : activeTab === 'messages' ? (
                <MessageEditForm
                  message={editingItem as Message}
                  onSave={handleSaveMessage}
                  onCancel={() => {
                    setEditingItem(null)
                    setIsAddingNew(false)
                  }}
                />
              ) : null}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Site Edit Form Component
function SiteEditForm({ site, onSave, onCancel }: { site: Site, onSave: (site: Site) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState(site)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">URL</label>
        <input
          type="url"
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Countries (comma-separated)</label>
        <input
          type="text"
          value={formData.countries.join(', ')}
          onChange={(e) => setFormData({ ...formData, countries: e.target.value.split(',').map(c => c.trim()) })}
          className="input-field"
          placeholder="USA, Canada, UK"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Carriers (comma-separated)</label>
        <input
          type="text"
          value={formData.carriers.join(', ')}
          onChange={(e) => setFormData({ ...formData, carriers: e.target.value.split(',').map(c => c.trim()) })}
          className="input-field"
          placeholder="Verizon, AT&T, T-Mobile"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Messages</label>
        <input
          type="number"
          value={formData.messages}
          onChange={(e) => setFormData({ ...formData, messages: parseInt(e.target.value) })}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
        <select
          value={formData.is_active ? 'active' : 'inactive'}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'active' })}
          className="input-field"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
        <select
          value={formData.priority || 'medium'}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'high' | 'medium' | 'low' })}
          className="input-field"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
        <select
          value={formData.is_active ? 'active' : 'inactive'}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'active' })}
          className="input-field"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
        <select
          value={formData.priority || 'medium'}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'high' | 'medium' | 'low' })}
          className="input-field"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>
      <div className="flex space-x-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          <Save className="w-4 h-4 inline mr-2" />
          Save
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
      </div>
    </form>
  )
}

// Panel Edit Form Component
function PanelEditForm({ panel, onSave, onCancel }: { 
  panel: PanelMember, 
  onSave: (panel: PanelMember, photoFile?: File) => void, 
  onCancel: () => void 
}) {
  const [formData, setFormData] = useState(panel)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    panel.photo && !panel.photo.includes('placeholder') 
      ? `http://localhost:5000${panel.photo}` 
      : null
  )

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Create preview URL
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    
    try {
      // Call onSave with both the form data and the selected file
      onSave(formData, selectedFile || undefined)
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Photo Upload Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo</label>
        <div className="flex items-center space-x-4">
          <div className="relative">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Profile preview"
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center border-2 border-gray-200">
                <span className="text-primary-700 font-semibold text-lg">
                  {formData.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
            )}
            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 border-white ${
              formData.role === 'Leader' ? 'bg-yellow-500 text-white' :
              formData.role === 'Sub Leader' ? 'bg-blue-500 text-white' :
              'bg-green-500 text-white'
            }`}>
              {formData.role === 'Leader' ? '👑' : 
               formData.role === 'Sub Leader' ? '⭐' : '🎯'}
            </div>
          </div>
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="photo-upload"
            />
            <label
              htmlFor="photo-upload"
              className="cursor-pointer inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Choose Photo
            </label>
            <p className="text-xs text-gray-500 mt-1">Max 5MB, JPG/PNG/GIF</p>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
        <select
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
          className="input-field"
        >
          <option value="Leader">Leader</option>
          <option value="Sub Leader">Sub Leader</option>
          <option value="Lead Generator">Lead Generator</option>
        </select>
      </div>
      <div className="flex space-x-3 pt-4">
        <button 
          type="submit" 
          className="btn-primary flex-1 disabled:opacity-50"
          disabled={uploading}
        >
          {uploading ? (
            <Loader className="w-4 h-4 inline mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 inline mr-2" />
          )}
          {uploading ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
      </div>
    </form>
  )
}

// Message Edit Form Component
function MessageEditForm({ message, onSave, onCancel }: { message: Message, onSave: (message: Message) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState(message)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
        <textarea
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="input-field min-h-[100px] resize-vertical"
          rows={4}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
          className="input-field"
        >
          <option value="general">General</option>
          <option value="announcement">Announcement</option>
          <option value="alert">Alert</option>
          <option value="info">Info</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
        <select
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
          className="input-field"
        >
          <option value={1}>Low (1)</option>
          <option value={2}>Medium (2)</option>
          <option value={3}>High (3)</option>
          <option value={4}>Critical (4)</option>
          <option value={5}>Urgent (5)</option>
        </select>
      </div>
      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">Active</span>
        </label>
      </div>
      <div className="flex space-x-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          <Save className="w-4 h-4 inline mr-2" />
          Save
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
      </div>
    </form>
  )
}
