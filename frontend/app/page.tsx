'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Globe, 
  Users, 
  MessageCircle, 
  ExternalLink, 
  Flag, 
  Wifi,
  Calendar,
  Clock,
  DollarSign,
  Download,
  Filter,
  Search,
  Loader
} from 'lucide-react'
import SiteCard from '@/components/SiteCard'
import SiteSlider from '@/components/SiteSlider'
import PanelTable from '@/components/PanelTable'
import AdminLogin from '@/components/AdminLogin'
import MessagesDisplay from '@/components/MessagesDisplay'
import { Site, PanelMember, MonthlyData } from '@/types'
import { apiClient } from '@/lib/api'

export default function Dashboard() {
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [sites, setSites] = useState<Site[]>([])
  const [panelMembers, setPanelMembers] = useState<PanelMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch data from API
  const fetchData = async (suppressErrors = false) => {
    try {
      setLoading(true)
      if (!suppressErrors) {
        setError(null) // Clear any previous errors
      }
      
      console.log('Fetching dashboard data...')
      
      // Fetch sites and panel members in parallel
      const [sitesResponse, panelResponse] = await Promise.all([
        apiClient.getSites(),
        apiClient.getPanelMembers()
      ])
      
      console.log('Sites response:', sitesResponse)
      console.log('Panel response:', panelResponse)
      
      if (sitesResponse.success) {
        setSites(sitesResponse.data || [])
      } else {
        console.error('Sites API failed:', sitesResponse.error)
      }
      
      if (panelResponse.success) {
        setPanelMembers(panelResponse.data || [])
      } else {
        console.error('Panels API failed:', panelResponse.error)
      }
      
    } catch (err) {
      console.error('Error fetching data:', err)
      
      // Only show error if we're not suppressing errors (i.e., not during navigation)
      if (!suppressErrors) {
        setError(`Failed to load dashboard data: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
      
      // Set empty arrays on error
      setSites([])
      setPanelMembers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredPanelMembers = panelMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === 'all' || member.role === filterRole
    return matchesSearch && matchesRole
  })

  if (isAdminMode) {
    return <AdminLogin 
      onBack={() => {
        // Clear authentication token before going back
        apiClient.clearToken()
        setIsAdminMode(false)
        // Refresh data without auth token to get public data, but don't show loading
        setTimeout(() => fetchData(true), 100) // Small delay to ensure state updates first
      }} 
      onDataUpdate={() => {
        // Refresh data when admin makes changes without reloading the page
        fetchData()
      }} 
    />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4 mx-4 mt-4">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button 
              onClick={() => window.location.reload()} 
              className="ml-4 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded text-sm transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white shadow-soft border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">Q</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">QuantubQube Dashboard</h1>
            </div>
            <button
              onClick={() => setIsAdminMode(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages Display */}
        <MessagesDisplay className="mb-8" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Section - Site Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <SiteSlider sites={sites} />
          </motion.div>

          {/* Right Section - Panel Members */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <Users className="w-5 h-5 text-primary-600" />
                <span>Panel Members</span>
              </h2>
              <div className="text-sm text-gray-500">
                {panelMembers.length} members
              </div>
            </div>

            {/* Search and Filter */}
            <div className="flex space-x-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="input-field w-40"
              >
                <option value="all">All Roles</option>
                <option value="Leader">Leader</option>
                <option value="Sub Leader">Sub Leader</option>
                <option value="Lead Generator">Lead Generator</option>
              </select>
            </div>

            <PanelTable members={filteredPanelMembers} />
          </motion.div>
        </div>
      </main>
    </div>
  )
}
