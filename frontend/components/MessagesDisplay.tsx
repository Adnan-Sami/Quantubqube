'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageCircle, 
  AlertTriangle, 
  Info, 
  Megaphone, 
  X,
  Clock
} from 'lucide-react'
import { Message } from '@/types'
import { apiClient } from '@/lib/api'

interface MessagesDisplayProps {
  className?: string
}

export default function MessagesDisplay({ className = '' }: MessagesDisplayProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [dismissedMessages, setDismissedMessages] = useState<Set<number>>(new Set())

  useEffect(() => {
    fetchMessages()
    
    // Get dismissed messages from localStorage
    const dismissed = localStorage.getItem('dismissedMessages')
    if (dismissed) {
      setDismissedMessages(new Set(JSON.parse(dismissed)))
    }
  }, [])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getMessages()
      if (response.success) {
        setMessages(response.data || [])
      }
    } catch (err) {
      console.error('Error fetching messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const dismissMessage = (messageId: number) => {
    const newDismissed = new Set(dismissedMessages)
    newDismissed.add(messageId)
    setDismissedMessages(newDismissed)
    localStorage.setItem('dismissedMessages', JSON.stringify(Array.from(newDismissed)))
  }

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <Megaphone className="w-5 h-5" />
      case 'alert':
        return <AlertTriangle className="w-5 h-5" />
      case 'info':
        return <Info className="w-5 h-5" />
      default:
        return <MessageCircle className="w-5 h-5" />
    }
  }

  const getMessageStyles = (type: string) => {
    switch (type) {
      case 'announcement':
        return 'bg-blue-50 border-blue-200 text-blue-800'
      case 'alert':
        return 'bg-red-50 border-red-200 text-red-800'
      case 'info':
        return 'bg-green-50 border-green-200 text-green-800'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getIconStyles = (type: string) => {
    switch (type) {
      case 'announcement':
        return 'text-blue-600'
      case 'alert':
        return 'text-red-600'
      case 'info':
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  const visibleMessages = messages
    .filter(message => message.is_active && !dismissedMessages.has(message.id))
    .sort((a, b) => {
      // Sort by priority (higher first), then by creation date (newer first)
      if (a.priority !== b.priority) {
        return b.priority - a.priority
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  if (loading) {
    return null // Don't show loading state for messages
  }

  if (visibleMessages.length === 0) {
    return null // Don't show anything if no messages
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <AnimatePresence>
        {visibleMessages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className={`
              relative rounded-lg border-l-4 p-4 shadow-sm
              ${getMessageStyles(message.type)}
            `}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <div className={`flex-shrink-0 ${getIconStyles(message.type)}`}>
                  {getMessageIcon(message.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg mb-2">
                    {message.title}
                  </h3>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </div>
                  <div className="flex items-center space-x-4 mt-3 text-xs opacity-75">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(message.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    {message.created_by_username && (
                      <span>by {message.created_by_username}</span>
                    )}
                    <span className="capitalize bg-white bg-opacity-50 px-2 py-0.5 rounded-full">
                      {message.type}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => dismissMessage(message.id)}
                className="flex-shrink-0 ml-4 p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors duration-200"
                title="Dismiss message"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
