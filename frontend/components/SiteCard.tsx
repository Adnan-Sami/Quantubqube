'use client'

import { motion } from 'framer-motion'
import { ExternalLink, Flag, Wifi, MessageCircle } from 'lucide-react'
import { Site } from '@/types'

interface SiteCardProps {
  site: Site
  delay?: number
  compact?: boolean // For show all view
}

export default function SiteCard({ site, delay = 0, compact = false }: SiteCardProps) {
  const cardClass = compact 
    ? "card card-hover p-3 h-full max-h-[350px] min-h-[300px] flex flex-col overflow-hidden bg-gradient-to-br from-white to-gray-50/30"
    : "card card-hover p-8 h-full min-h-[420px] flex flex-col overflow-hidden bg-gradient-to-br from-white to-gray-50/30"

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={cardClass}
    >
      {/* Header Section */}
      <div className={`flex items-start justify-between ${compact ? 'mb-2' : 'mb-6'}`}>
        <div className={`flex-1 min-w-0 ${compact ? 'pr-2' : 'pr-4'}`}>
          <h3 className={`font-bold text-gray-900 truncate leading-tight ${compact ? 'text-sm mb-1' : 'text-lg mb-1'}`}>
            {site.name}
          </h3>
          {!compact && (
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 flex items-center space-x-2 text-sm font-medium transition-all duration-200 group hover:translate-x-1"
              title={site.url}
            >
              <span className="truncate">{site.url.replace(/^https?:\/\//, '')}</span>
              <ExternalLink className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
            </a>
          )}
        </div>
        <div className={`flex ${compact ? 'flex-col gap-1' : 'flex-col gap-3'} items-end flex-shrink-0`}>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full text-center shadow-sm ${
            compact ? 'min-w-[50px]' : 'min-w-[60px]'
          } ${site.is_active ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-gray-100 text-gray-800 border border-gray-200'}`}>
            {site.is_active ? (compact ? '✓' : '✓ Active') : (compact ? '●' : '● Inactive')}
          </span>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full text-center shadow-sm ${
            compact ? 'min-w-[50px]' : 'min-w-[60px]'
          } ${site.priority === 'high' ? 'bg-red-100 text-red-800 border border-red-200' :
            site.priority === 'low' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
            'bg-amber-100 text-amber-800 border border-amber-200'
          }`}>
            {site.priority === 'high' ? '🔥 High' : 
             site.priority === 'low' ? '📘 Low' : 
             '⚡ Medium'}
          </span>
        </div>
      </div>

      {/* Content Sections */}
      <div className={`flex-1 overflow-hidden ${compact ? 'space-y-2' : 'space-y-3'}`}>
        {/* Countries Section */}
        <div className={`bg-blue-50/50 rounded-lg border border-blue-100/50 ${compact ? 'p-2' : 'p-3'}`}>
          <div className={`flex items-center space-x-2 ${compact ? 'mb-1' : 'mb-2'}`}>
            <div className={`bg-blue-100 rounded-full flex items-center justify-center ${compact ? 'w-5 h-5' : 'w-6 h-6'}`}>
              <Flag className={`text-blue-600 flex-shrink-0 ${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
            </div>
            <span className={`font-semibold text-blue-900 ${compact ? 'text-xs' : 'text-xs'}`}>Countries</span>
            <span className={`text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full ${compact ? 'text-xs' : 'text-xs'}`}>
              {site.countries?.length || 0}
            </span>
          </div>
          <div className={`flex flex-wrap gap-1 overflow-hidden ${compact ? 'max-h-8' : 'max-h-12'}`}>
            {(site.countries || []).slice(0, compact ? 1 : 2).map((country, index) => (
              <span
                key={index}
                className={`bg-white text-blue-700 font-medium rounded-full border border-blue-200 shadow-sm truncate ${
                  compact ? 'px-1.5 py-0.5 text-xs max-w-[60px]' : 'px-2 py-1 text-xs'
                }`}
                title={country}
              >
                {compact ? (country.length > 6 ? country.substring(0, 6) + '...' : country) : country}
              </span>
            ))}
            {(site.countries?.length || 0) > (compact ? 1 : 2) && (
              <span className={`bg-blue-200 text-blue-800 font-medium rounded-full shadow-sm ${
                compact ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-xs'
              }`}>
                +{(site.countries?.length || 0) - (compact ? 1 : 2)}
              </span>
            )}
          </div>
        </div>

        {/* Carriers Section */}
        <div className={`bg-green-50/50 rounded-lg border border-green-100/50 ${compact ? 'p-2' : 'p-3'}`}>
          <div className={`flex items-center space-x-2 ${compact ? 'mb-1' : 'mb-2'}`}>
            <div className={`bg-green-100 rounded-full flex items-center justify-center ${compact ? 'w-5 h-5' : 'w-6 h-6'}`}>
              <Wifi className={`text-green-600 flex-shrink-0 ${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
            </div>
            <span className={`font-semibold text-green-900 ${compact ? 'text-xs' : 'text-xs'}`}>Carriers</span>
            <span className={`text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full ${compact ? 'text-xs' : 'text-xs'}`}>
              {site.carriers?.length || 0}
            </span>
          </div>
          <div className={`flex flex-wrap gap-1 overflow-hidden ${compact ? 'max-h-8' : 'max-h-12'}`}>
            {(site.carriers || []).slice(0, compact ? 1 : 2).map((carrier, index) => (
              <span
                key={index}
                className={`bg-white text-green-700 font-medium rounded-full border border-green-200 shadow-sm truncate ${
                  compact ? 'px-1.5 py-0.5 text-xs max-w-[60px]' : 'px-2 py-1 text-xs'
                }`}
                title={carrier}
              >
                {compact ? (carrier.length > 6 ? carrier.substring(0, 6) + '...' : carrier) : carrier}
              </span>
            ))}
            {(site.carriers?.length || 0) > (compact ? 1 : 2) && (
              <span className={`bg-green-200 text-green-800 font-medium rounded-full shadow-sm ${
                compact ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-xs'
              }`}>
                +{(site.carriers?.length || 0) - (compact ? 1 : 2)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Messages Section - Fixed at bottom */}
      <div className={`mt-auto flex-shrink-0 ${compact ? 'pt-1' : 'pt-2'}`}>
        <div className={`bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100/50 ${compact ? 'p-2' : 'p-3'}`}>
          <div className={`flex items-center justify-between ${compact ? 'mb-1' : 'mb-2'}`}>
            <div className={`flex items-center ${compact ? 'space-x-2' : 'space-x-3'}`}>
              <div className={`bg-purple-100 rounded-full flex items-center justify-center ${compact ? 'w-5 h-5' : 'w-6 h-6'}`}>
                <MessageCircle className={`text-purple-600 flex-shrink-0 ${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
              </div>
              <span className={`font-semibold text-purple-900 ${compact ? 'text-xs' : 'text-xs'}`}>
                {compact ? 'Msg' : 'Latest Message'}
              </span>
            </div>
            <span className={`text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded-full font-medium ${compact ? 'text-xs' : 'text-xs'}`}>
              {site.messages.toLocaleString()}
            </span>
          </div>
          
          {site.recentMessage ? (
            <div className={`bg-white/80 backdrop-blur-sm border border-purple-200/50 rounded-lg shadow-sm ${compact ? 'p-1.5' : 'p-2'}`}>
              <p className={`text-gray-800 leading-relaxed ${compact ? 'text-xs line-clamp-1 mb-1' : 'text-xs line-clamp-2 mb-2'}`}>
                {compact ? (site.recentMessage.length > 40 ? site.recentMessage.substring(0, 40) + '...' : site.recentMessage) : site.recentMessage}
              </p>
              <div className={`flex items-center space-x-1 text-purple-600 ${compact ? 'text-xs' : 'text-xs'}`}>
                <span className={`bg-purple-400 rounded-full ${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></span>
                <span>{compact ? 'Recent' : 'Recent activity'}</span>
              </div>
            </div>
          ) : (
            <div className={`bg-white/60 border border-purple-200/50 rounded-lg text-center ${compact ? 'p-1.5' : 'p-2'}`}>
              <p className={`text-purple-700 italic ${compact ? 'text-xs mb-1' : 'text-xs mb-2'}`}>
                {compact ? 'No messages' : 'No messages yet'}
              </p>
              <div className={`flex items-center justify-center space-x-1 text-purple-500 ${compact ? 'text-xs' : 'text-xs'}`}>
                <span className={`bg-purple-300 rounded-full ${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></span>
                <span>{compact ? 'Waiting' : 'Waiting for activity'}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// Placeholder component for the Globe icon
function Globe({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
