'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { MonthlyData } from '@/types'

interface MonthlyDataFormProps {
  memberId: number
  onSave: (data: Omit<MonthlyData, 'id' | 'member_id' | 'created_at'>) => void
}

export default function MonthlyDataForm({ memberId, onSave }: MonthlyDataFormProps) {
  const [formData, setFormData] = useState({
    month: '',
    datesWorked: 0,
    workingHours: 0,
    payout: 0,
    totalPaid: 0,
    payDate: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    // Reset form
    setFormData({
      month: '',
      datesWorked: 0,
      workingHours: 0,
      payout: 0,
      totalPaid: 0,
      payDate: ''
    })
  }

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <h4 className="text-md font-medium text-gray-900 mb-3">Add Monthly Record</h4>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
          <input
            type="month"
            value={formData.month}
            onChange={(e) => setFormData({ ...formData, month: e.target.value })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dates Worked</label>
          <input
            type="number"
            min="0"
            max="31"
            value={formData.datesWorked}
            onChange={(e) => setFormData({ ...formData, datesWorked: parseInt(e.target.value) || 0 })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Working Hours</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={formData.workingHours}
            onChange={(e) => setFormData({ ...formData, workingHours: parseFloat(e.target.value) || 0 })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Payout (৳)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.payout}
            onChange={(e) => setFormData({ ...formData, payout: parseFloat(e.target.value) || 0 })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Paid (৳)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.totalPaid}
            onChange={(e) => setFormData({ ...formData, totalPaid: parseFloat(e.target.value) || 0 })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pay Date</label>
          <input
            type="date"
            value={formData.payDate}
            onChange={(e) => setFormData({ ...formData, payDate: e.target.value })}
            className="input-field"
            required
          />
        </div>
        <div className="md:col-span-3">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4 inline mr-2" />
            Add Monthly Record
          </button>
        </div>
      </form>
    </div>
  )
}
