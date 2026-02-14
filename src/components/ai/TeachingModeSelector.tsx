'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Check, AlertCircle, TrendingUp, Zap, Info } from 'lucide-react'
import {
  TeachingMode,
  TEACHING_MODES,
  ModeRecommendation,
  recommendTeachingMode,
  generateModeExplanation,
  getModeChangeImpact,
  ClassMetrics,
} from '@/lib/ai/teaching-modes'
import AIAssistantPanel from './AIAssistantPanel'

interface TeachingModeSelectorProps {
  currentMode: TeachingMode
  classMetrics: ClassMetrics
  onModeChange: (mode: TeachingMode) => void
  showAssistant?: boolean
}

export default function TeachingModeSelector({
  currentMode,
  classMetrics,
  onModeChange,
  showAssistant = true,
}: TeachingModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<TeachingMode>(currentMode)
  const [recommendation, setRecommendation] = useState<ModeRecommendation | null>(null)
  const [showRecommendation, setShowRecommendation] = useState(false)
  const [showDetails, setShowDetails] = useState<TeachingMode | null>(null)
  const [aiMessage, setAiMessage] = useState('')
  const [showAI, setShowAI] = useState(false)

  useEffect(() => {
    // Auto-generate recommendation
    const rec = recommendTeachingMode(classMetrics)
    setRecommendation(rec)

    // Show AI assistant if mode change is recommended
    if (rec.suggestedMode !== currentMode && rec.confidence > 70) {
      setShowRecommendation(true)
      const explanation = generateModeExplanation(rec)
      setAiMessage(explanation)
      if (showAssistant) {
        setShowAI(true)
      }
    }
  }, [classMetrics, currentMode, showAssistant])

  const handleModeSelect = (mode: TeachingMode) => {
    setSelectedMode(mode)
    
    // Show impact analysis
    if (mode !== currentMode) {
      const impact = getModeChangeImpact(currentMode, mode)
      const impactMessage = `Switching from ${TEACHING_MODES[currentMode].name} to ${TEACHING_MODES[mode].name}:

**Transition Difficulty:** ${impact.difficulty.toUpperCase()}
**Estimated Time:** ${impact.timeRequired}

**Steps to implement:**
${impact.steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

${impact.warnings.length > 0 ? `\n⚠️ **Important:**\n${impact.warnings.map(w => `• ${w}`).join('\n')}` : ''}`

      setAiMessage(impactMessage)
      setShowAI(true)
    }
  }

  const handleConfirmChange = () => {
    onModeChange(selectedMode)
    setShowAI(false)
  }

  const modes: TeachingMode[] = ['traditional', 'interactive', 'remedial', 'advanced']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-400" />
            AI Teaching Strategy Mode
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Auto-optimized based on engagement and performance
          </p>
        </div>

        {recommendation && recommendation.confidence > 70 && recommendation.suggestedMode !== currentMode && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            className="glass-card px-4 py-2 border border-yellow-500/50 bg-yellow-500/10"
          >
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-400 animate-pulse" />
              <span className="text-sm font-semibold text-yellow-400">
                Mode Change Suggested
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Mode Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {modes.map((mode, index) => {
          const modeInfo = TEACHING_MODES[mode]
          const isRecommended = recommendation?.suggestedMode === mode
          const isCurrent = currentMode === mode
          const isSelected = selectedMode === mode

          return (
            <motion.button
              key={mode}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleModeSelect(mode)}
              onMouseEnter={() => setShowDetails(mode)}
              onMouseLeave={() => setShowDetails(null)}
              className={`relative glass-card-hover p-6 text-left transition-all ${
                isSelected
                  ? `ring-2 ring-${modeInfo.color}-500 border-${modeInfo.color}-500/50`
                  : 'border-white/10'
              }`}
            >
              {/* Recommended badge */}
              {isRecommended && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold shadow-lg"
                >
                  <Sparkles className="h-3 w-3 inline mr-1" />
                  AI Pick
                </motion.div>
              )}

              {/* Current mode indicator */}
              {isCurrent && (
                <div className="absolute top-3 right-3">
                  <div className="px-2 py-1 rounded-full bg-green-500/20 border border-green-500/50 text-green-400 text-xs font-semibold flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    Active
                  </div>
                </div>
              )}

              {/* Icon */}
              <div className="mb-4">
                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br from-${modeInfo.color}-500/20 to-${modeInfo.color}-600/20 border border-${modeInfo.color}-500/30`}>
                  <span className="text-4xl">{modeInfo.icon}</span>
                </div>
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-slate-100 mb-2">{modeInfo.name}</h3>

              {/* Description */}
              <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                {modeInfo.description}
              </p>

              {/* Metrics */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Pace:</span>
                  <span className="text-slate-300 capitalize">{modeInfo.pace}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Interaction:</span>
                  <span className="text-slate-300 capitalize">{modeInfo.interactionLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Level:</span>
                  <span className="text-slate-300 capitalize">{modeInfo.difficultyLevel}</span>
                </div>
              </div>

              {/* Hover details */}
              <AnimatePresence>
                {showDetails === mode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-white/10"
                  >
                    <p className="text-xs text-slate-400 font-semibold mb-2">Ideal for:</p>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {modeInfo.idealFor.slice(0, 2).map((ideal, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <Check className="h-3 w-3 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{ideal}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Selection indicator */}
              {isSelected && (
                <motion.div
                  layoutId="selected-indicator"
                  className="absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none"
                  transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                />
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Recommendation Details */}
      {recommendation && showRecommendation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border-purple-500/50 bg-purple-500/5"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-500/20 border border-purple-500/30">
                  <TrendingUp className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">AI Recommendation</h3>
                  <p className="text-sm text-slate-400">
                    {recommendation.confidence}% confidence based on class analytics
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRecommendation(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {/* Suggested mode */}
              <div>
                <p className="text-sm text-slate-400 mb-2">Suggested Mode:</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                  <span className="text-2xl">{TEACHING_MODES[recommendation.suggestedMode].icon}</span>
                  <span className="font-bold text-slate-100">
                    {TEACHING_MODES[recommendation.suggestedMode].name}
                  </span>
                </div>
              </div>

              {/* Reasoning */}
              <div>
                <p className="text-sm text-slate-400 mb-2">Why this mode?</p>
                <ul className="space-y-2">
                  {recommendation.reasoning.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <AlertCircle className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Benefits */}
              <div>
                <p className="text-sm text-slate-400 mb-2">Expected Benefits:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {recommendation.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      {selectedMode !== currentMode && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-end gap-4"
        >
          <button
            onClick={() => setSelectedMode(currentMode)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmChange}
            className="btn btn-primary flex items-center gap-2"
          >
            <Check className="h-5 w-5" />
            Switch to {TEACHING_MODES[selectedMode].name}
          </button>
        </motion.div>
      )}

      {/* AI Assistant */}
      {showAssistant && (
        <AIAssistantPanel
          message={aiMessage}
          title="Teaching Strategy Assistant"
          type="suggestion"
          isVisible={showAI}
          onClose={() => setShowAI(false)}
          autoHide={false}
        />
      )}
    </div>
  )
}
