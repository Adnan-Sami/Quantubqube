'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronDown, 
  ChevronRight, 
  Download, 
  Edit,
  User,
  Crown,
  Users,
  Target
} from 'lucide-react'
import { PanelMember } from '@/types'

interface PanelTableProps {
  members: PanelMember[]
}

// Component for handling profile picture display
function ProfilePicture({ member }: { member: PanelMember }) {
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  
  const hasValidPhoto = member.photo && !member.photo.includes('placeholder') && !member.photo.includes('/api/placeholder')
  const shouldShowImage = hasValidPhoto && !imageError

  return (
    <div className="relative">
      {shouldShowImage && (
        <img
          src={`http://localhost:5000${member.photo}`}
          alt={member.name}
          className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-gray-100"
          onLoad={() => {
            console.log(`✅ Image loaded successfully: ${member.name} - ${member.photo}`)
            setImageLoaded(true)
          }}
          onError={() => {
            console.log(`❌ Image failed to load: ${member.name} - ${member.photo}`)
            setImageError(true)
          }}
          style={{ display: imageLoaded && !imageError ? 'block' : 'none' }}
        />
      )}
      <div 
        className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center border-2 border-white shadow-sm ring-2 ring-gray-100"
        style={{ display: shouldShowImage && imageLoaded && !imageError ? 'none' : 'flex' }}
      >
        <span className="text-primary-700 font-semibold text-sm">
          {member.name.split(' ').map(n => n[0]).join('')}
        </span>
      </div>
      {/* Role indicator badge */}
      <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 border-white ${
        member.role === 'Leader' ? 'bg-yellow-500 text-white' :
        member.role === 'Sub Leader' ? 'bg-blue-500 text-white' :
        'bg-green-500 text-white'
      }`}>
        {member.role === 'Leader' ? '👑' : 
         member.role === 'Sub Leader' ? '⭐' : '🎯'}
      </div>
    </div>
  )
}

export default function PanelTable({ members }: PanelTableProps) {
  const [expandedMember, setExpandedMember] = useState<number | null>(null)

  // Show empty state if no members
  if (members.length === 0) {
    return (
      <div className="card p-8 text-center">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Panel Members Yet</h3>
        <p className="text-gray-500">Add team members from the admin panel to get started.</p>
      </div>
    )
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Leader':
        return <Crown className="w-4 h-4 text-yellow-500" />
      case 'Sub Leader':
        return <Users className="w-4 h-4 text-blue-500" />
      case 'Lead Generator':
        return <Target className="w-4 h-4 text-green-500" />
      default:
        return <User className="w-4 h-4 text-gray-500" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Leader':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'Sub Leader':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'Lead Generator':
        return 'bg-green-50 text-green-700 border-green-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const exportToCSV = (member: PanelMember) => {
    const headers = ['Month', 'Dates Worked', 'Working Hours', 'Payout', 'Total Paid', 'Pay Date']
    const csvContent = [
      headers.join(','),
      ...member.monthlyData.map(data => 
        [data.month, data.datesWorked, data.workingHours, data.payout, data.totalPaid, data.payDate].join(',')
      )
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${member.name.replace(/\s+/g, '_')}_data.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Member
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Monthly Summary
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            <AnimatePresence>
              {members.map((member, index) => (
                <motion.tr
                  key={member.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <ProfilePicture member={member} />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{member.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getRoleIcon(member.role)}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getRoleColor(member.role)}`}>
                        {member.role}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <div className="font-medium">
                        {member.monthlyData.length} months
                      </div>
                      <div className="text-gray-500">
                        Total: ৳{member.monthlyData.reduce((sum, data) => sum + data.totalPaid, 0).toLocaleString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setExpandedMember(expandedMember === member.id ? null : member.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      >
                        {expandedMember === member.id ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => exportToCSV(member)}
                        className="p-2 text-gray-400 hover:text-primary-600 transition-colors duration-200"
                        title="Export to CSV"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors duration-200"
                        title="Edit member"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Expanded Monthly Data */}
      <AnimatePresence>
        {expandedMember && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-100 bg-gray-50"
          >
            <div className="px-6 py-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Monthly Details</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 font-medium text-gray-700">Month</th>
                      <th className="text-left py-2 font-medium text-gray-700">Dates</th>
                      <th className="text-left py-2 font-medium text-gray-700">Hours</th>
                      <th className="text-left py-2 font-medium text-gray-700">Payout</th>
                      <th className="text-left py-2 font-medium text-gray-700">Total Paid</th>
                      <th className="text-left py-2 font-medium text-gray-700">Pay Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.find(m => m.id === expandedMember)?.monthlyData.map((data, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 text-gray-900 font-medium">{data.month}</td>
                        <td className="py-2 text-gray-600">{data.datesWorked}</td>
                        <td className="py-2 text-gray-600">{data.workingHours}</td>
                        <td className="py-2 text-gray-600">৳{data.payout.toLocaleString()}</td>
                        <td className="py-2 text-gray-600">৳{data.totalPaid.toLocaleString()}</td>
                        <td className="py-2 text-gray-600">{new Date(data.payDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
