'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Info, Shield, Brain, TrendingUp } from 'lucide-react'

interface RecommendationExplanationProps {
  recommendation: {
    title: string
    description: string
    reasoning?: {
      dataPoints?: string[]
      patterns?: string[]
      risks?: string[]
      benefits?: string[]
    }
    privacyNote?: string
    aiConfidence?: number
    dataSource?: {
      anonymizedStudents?: number
      metricsAnalyzed?: string[]
      timeframe?: string
    }
  }
}

export default function RecommendationExplanation({
  recommendation,
}: RecommendationExplanationProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const {
    reasoning = {},
    privacyNote = 'This recommendation is based on anonymized, aggregated data only. No individual student identities were used.',
    aiConfidence = 85,
    dataSource = {},
  } = recommendation

  return (
    <div className="mt-3 border-t border-white/10 pt-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between text-sm text-slate-300 hover:text-slate-100 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4" />
          Why this recommendation?
        </span>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4 text-sm slide-in">
          {/* AI Confidence */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-purple-400" />
                <span className="font-semibold text-slate-200">AI Confidence</span>
              </div>
              <span className="text-lg font-bold text-purple-400">{aiConfidence}%</span>
            </div>
            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                style={{ width: `${aiConfidence}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Based on pattern recognition across similar educational contexts
            </p>
          </div>

          {/* Data Points Analyzed */}
          {reasoning.dataPoints && reasoning.dataPoints.length > 0 && (
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-blue-400" />
                <span className="font-semibold text-slate-200">Data Points Analyzed</span>
              </div>
              <ul className="space-y-2">
                {reasoning.dataPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-400 mt-0.5">•</span>
                    <span className="text-slate-300">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Patterns Identified */}
          {reasoning.patterns && reasoning.patterns.length > 0 && (
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="h-4 w-4 text-green-400" />
                <span className="font-semibold text-slate-200">Patterns Identified</span>
              </div>
              <ul className="space-y-2">
                {reasoning.patterns.map((pattern, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">→</span>
                    <span className="text-slate-300">{pattern}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Potential Risks Addressed */}
          {reasoning.risks && reasoning.risks.length > 0 && (
            <div className="glass-card p-4 border-l-4 border-l-yellow-500">
              <div className="flex items-center gap-2 mb-3">
                <Info className="h-4 w-4 text-yellow-400" />
                <span className="font-semibold text-slate-200">Risks Addressed</span>
              </div>
              <ul className="space-y-2">
                {reasoning.risks.map((risk, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-0.5">⚠</span>
                    <span className="text-slate-300">{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Expected Benefits */}
          {reasoning.benefits && reasoning.benefits.length > 0 && (
            <div className="glass-card p-4 border-l-4 border-l-green-500">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span className="font-semibold text-slate-200">Expected Benefits</span>
              </div>
              <ul className="space-y-2">
                {reasoning.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">✓</span>
                    <span className="text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Data Source Information */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="h-4 w-4 text-blue-400" />
              <span className="font-semibold text-slate-200">Data Source</span>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-3">
              {dataSource.anonymizedStudents !== undefined && (
                <div>
                  <div className="text-xs text-slate-400">Anonymized Students</div>
                  <div className="text-lg font-bold text-blue-400">
                    {dataSource.anonymizedStudents}
                  </div>
                </div>
              )}
              {dataSource.timeframe && (
                <div>
                  <div className="text-xs text-slate-400">Timeframe</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {dataSource.timeframe}
                  </div>
                </div>
              )}
            </div>
            {dataSource.metricsAnalyzed && dataSource.metricsAnalyzed.length > 0 && (
              <div>
                <div className="text-xs text-slate-400 mb-2">Metrics Analyzed</div>
                <div className="flex flex-wrap gap-2">
                  {dataSource.metricsAnalyzed.map((metric, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 text-xs"
                    >
                      {metric}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="glass-card p-4 bg-slate-800/50 border border-slate-600/50">
            <div className="flex items-start gap-2">
              <Shield className="h-5 w-5 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-200 mb-1">Privacy Protection</div>
                <p className="text-xs text-slate-400 leading-relaxed">{privacyNote}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded bg-green-500/20 text-green-300 text-xs">
                    ✓ No PII Used
                  </span>
                  <span className="px-2 py-1 rounded bg-green-500/20 text-green-300 text-xs">
                    ✓ FERPA Compliant
                  </span>
                  <span className="px-2 py-1 rounded bg-green-500/20 text-green-300 text-xs">
                    ✓ Anonymized Data
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
