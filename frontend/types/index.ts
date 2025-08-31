export interface Site {
  id: number
  name: string
  url: string
  countries: string[]
  carriers: string[]
  messages: number
  recentMessage?: string // Latest message content to display
  is_active?: boolean // Active/Inactive status
  priority?: 'high' | 'medium' | 'low' // Priority level
}

export interface MonthlyData {
  month: string
  datesWorked: number
  workingHours: number
  payout: number
  totalPaid: number
  payDate: string
}

export interface PanelMember {
  id: number
  name: string
  role: 'Leader' | 'Sub Leader' | 'Lead Generator'
  photo: string
  monthlyData: MonthlyData[]
}

export interface AdminUser {
  id: number
  username: string
  role: string
}

export interface Message {
  id: number
  title: string
  content: string
  type: 'general' | 'announcement' | 'alert' | 'info'
  is_active: boolean
  priority: number
  created_by: number
  created_by_username?: string
  created_at: string
  updated_at: string
}
