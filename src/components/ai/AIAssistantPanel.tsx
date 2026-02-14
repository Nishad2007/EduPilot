'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Brain, Zap, TrendingUp, MessageSquare, X, Minimize2, Maximize2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface AIAssistantPanelProps {
  message: string
  title?: string
  type?: 'info' | 'suggestion' | 'insight' | 'warning'
  isVisible?: boolean
  onClose?: () => void
  autoHide?: boolean
  autoHideDelay?: number
}

export default function AIAssistantPanel({
  message,
  title = 'AI Assistant',
  type = 'info',
  isVisible = true,
  onClose,
  autoHide = false,
  autoHideDelay = 10000,
}: AIAssistantPanelProps) {
  const [show, setShow] = useState(isVisible)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isTyping, setIsTyping] = useState(true)
  const [displayedMessage, setDisplayedMessage] = useState('')

  useEffect(() => {
    setShow(isVisible)
  }, [isVisible])

  useEffect(() => {
    if (autoHide && show && !isMinimized) {
      const timer = setTimeout(() => {
        setShow(false)
        onClose?.()
      }, autoHideDelay)
      return () => clearTimeout(timer)
    }
  }, [autoHide, autoHideDelay, show, isMinimized, onClose])

  // Typing animation effect
  useEffect(() => {
    if (!show || isMinimized) return

    setIsTyping(true)
    setDisplayedMessage('')
    
    let currentIndex = 0
    const typingInterval = setInterval(() => {
      if (currentIndex < message.length) {
        setDisplayedMessage(message.substring(0, currentIndex + 1))
        currentIndex++
      } else {
        setIsTyping(false)
        clearInterval(typingInterval)
      }
    }, 20) // 20ms per character for smooth typing

    return () => clearInterval(typingInterval)
  }, [message, show, isMinimized])

  const getTypeConfig = () => {
    switch (type) {
      case 'suggestion':
        return {
          icon: Zap,
          gradient: 'from-yellow-500 via-orange-500 to-red-500',
          bgGradient: 'from-yellow-500/10 to-orange-500/10',
          borderColor: 'border-yellow-500/50',
          iconColor: 'text-yellow-400',
        }
      case 'insight':
        return {
          icon: TrendingUp,
          gradient: 'from-blue-500 via-cyan-500 to-teal-500',
          bgGradient: 'from-blue-500/10 to-cyan-500/10',
          borderColor: 'border-blue-500/50',
          iconColor: 'text-blue-400',
        }
      case 'warning':
        return {
          icon: MessageSquare,
          gradient: 'from-red-500 via-pink-500 to-purple-500',
          bgGradient: 'from-red-500/10 to-pink-500/10',
          borderColor: 'border-red-500/50',
          iconColor: 'text-red-400',
        }
      default:
        return {
          icon: Brain,
          gradient: 'from-purple-500 via-pink-500 to-blue-500',
          bgGradient: 'from-purple-500/10 to-pink-500/10',
          borderColor: 'border-purple-500/50',
          iconColor: 'text-purple-400',
        }
    }
  }

  const config = getTypeConfig()
  const Icon = config.icon

  if (!show) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className={`fixed bottom-6 right-6 z-50 ${isMinimized ? 'w-16 h-16' : 'w-96 max-w-[calc(100vw-3rem)]'}`}
      >
        {/* Animated glow effect */}
        <div className={`absolute inset-0 bg-gradient-to-r ${config.gradient} opacity-20 blur-xl rounded-2xl animate-pulse`}></div>

        {/* Main panel */}
        <div className={`relative glass-card border ${config.borderColor} overflow-hidden`}>
          {/* Animated background gradient */}
          <div className={`absolute inset-0 bg-gradient-to-br ${config.bgGradient} opacity-50`}></div>
          
          {/* Scanning line animation */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent"
            animate={{
              y: [0, 300, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'linear',
            }}
          />

          <div className="relative z-10">
            {isMinimized ? (
              // Minimized state
              <button
                onClick={() => setIsMinimized(false)}
                className="w-full h-16 flex items-center justify-center hover:scale-110 transition-transform"
              >
                <div className="relative">
                  <Icon className={`h-8 w-8 ${config.iconColor}`} />
                  <motion.div
                    className="absolute -top-1 -right-1"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles className="h-4 w-4 text-yellow-400" />
                  </motion.div>
                </div>
              </button>
            ) : (
              // Expanded state
              <>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {/* Rotating ring */}
                      <motion.div
                        className={`absolute inset-0 rounded-full border-2 border-dashed ${config.borderColor}`}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                      />
                      
                      {/* Icon */}
                      <div className={`relative p-2 rounded-full bg-gradient-to-br ${config.bgGradient}`}>
                        <Icon className={`h-5 w-5 ${config.iconColor}`} />
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                        {title}
                        <motion.div
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Sparkles className="h-3 w-3 text-yellow-400" />
                        </motion.div>
                      </h3>
                      <p className="text-xs text-slate-400">Powered by AI</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMinimized(true)}
                      className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <Minimize2 className="h-4 w-4 text-slate-400" />
                    </button>
                    {onClose && (
                      <button
                        onClick={() => {
                          setShow(false)
                          onClose()
                        }}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <X className="h-4 w-4 text-slate-400" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="prose prose-invert prose-sm max-w-none">
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {displayedMessage}
                      {isTyping && (
                        <motion.span
                          className="inline-block w-0.5 h-4 bg-blue-400 ml-1"
                          animate={{ opacity: [1, 0] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                        />
                      )}
                    </p>
                  </div>

                  {/* AI thinking indicator */}
                  {isTyping && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <motion.div
                        className="flex gap-1"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-1.5 h-1.5 bg-pink-400 rounded-full" style={{ animationDelay: '0.4s' }}></div>
                      </motion.div>
                      <span>AI is analyzing...</span>
                    </div>
                  )}
                </div>

                {/* Waveform visualization at bottom */}
                <div className="h-12 border-t border-white/10 flex items-center justify-center gap-1 px-4 overflow-hidden">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className={`w-1 rounded-full bg-gradient-to-t ${config.gradient}`}
                      animate={{
                        height: [
                          Math.random() * 20 + 10,
                          Math.random() * 30 + 10,
                          Math.random() * 20 + 10,
                        ],
                        opacity: [0.3, 0.8, 0.3],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.03,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
