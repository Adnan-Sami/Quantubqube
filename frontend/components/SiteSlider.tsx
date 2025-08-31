'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Globe, Eye } from 'lucide-react'
import SiteCard from './SiteCard'
import { Site } from '@/types'

interface SiteSliderProps {
  sites: Site[]
}

export default function SiteSlider({ sites }: SiteSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlay, setIsAutoPlay] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlay && sites.length > 1 && !showAll) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex >= sites.length - 1 ? 0 : prevIndex + 1))
      }, 4000) // Change slide every 4 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isAutoPlay, sites.length, showAll])

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex >= sites.length - 1 ? 0 : prevIndex + 1))
  }

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex <= 0 ? sites.length - 1 : prevIndex - 1))
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  if (sites.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <Globe className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Sites Yet</h3>
        <p className="text-gray-500 mb-4">Get started by adding your first site from the admin panel.</p>
      </div>
    )
  }

  if (showAll) {
    return (
      <div className="space-y-4">
        {/* Header with back button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowAll(false)}
            className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Slider</span>
          </button>
          <div className="text-sm text-gray-500">
            Showing all {sites.length} sites
          </div>
        </div>
        
        {/* Grid view of all sites */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sites.map((site, index) => (
            <SiteCard key={site.id} site={site} delay={index * 0.05} compact={true} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Globe className="w-5 h-5 text-primary-600" />
            <span>Site Information</span>
          </h2>
          {sites.length > 1 && (
            <button
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              className={`text-xs px-2 py-1 rounded ${
                isAutoPlay ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {isAutoPlay ? 'Auto' : 'Manual'}
            </button>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm text-gray-500">
            {sites.length} sites active
          </div>
          {sites.length > 1 && (
            <button
              onClick={() => setShowAll(true)}
              className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 transition-colors text-sm"
            >
              <Eye className="w-4 h-4" />
              <span>Show All</span>
            </button>
          )}
        </div>
      </div>

      {/* Single Card Display */}
      <div className="relative">
        {/* Container with proper spacing for arrows */}
        <div className="flex items-center justify-center px-16">
          {/* Navigation Buttons */}
          {sites.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={nextSlide}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </>
          )}

          {/* Current Site Card */}
          <div className="w-full max-w-2xl">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SiteCard site={sites[currentIndex]} delay={0} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Pagination Controls */}
      {sites.length > 1 && (
        <div className="flex items-center justify-center space-x-4 mt-6">
          {/* Previous Button */}
          <button
            onClick={prevSlide}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Previous
          </button>
          
          {/* Page Numbers */}
          <div className="flex items-center space-x-1">
            {sites.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-10 h-10 text-sm font-medium rounded-lg transition-colors ${
                  index === currentIndex
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          {/* Next Button */}
          <button
            onClick={nextSlide}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Site Counter */}
      {sites.length > 1 && (
        <div className="text-center text-sm text-gray-500 mt-4">
          Site {currentIndex + 1} of {sites.length}
        </div>
      )}
    </div>
  )
}
