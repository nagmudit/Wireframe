'use client'

import { useState } from 'react'
import { ImprovementAction, SOURCE_CONFIG, IMPACT_CONFIG } from '@/lib/improvementTypes'
import { generateChangePreview } from '@/lib/improvementPrompt'

interface ActionCardProps {
  action: ImprovementAction
  isApplying: boolean
  isSelected: boolean
  onApply: (action: ImprovementAction) => void
  onToggleSelect: (actionId: string) => void
  selectionMode: boolean
}

export default function ActionCard({ 
  action, 
  isApplying, 
  isSelected,
  onApply, 
  onToggleSelect,
  selectionMode,
}: ActionCardProps) {
  const [showPreview, setShowPreview] = useState(false)
  
  const sourceConfig = SOURCE_CONFIG[action.source]
  const impactConfig = IMPACT_CONFIG[action.impact]
  const preview = generateChangePreview(action)
  
  return (
    <div 
      className={`bg-white border rounded-lg p-4 transition-all ${
        isSelected 
          ? 'border-gray-900 ring-2 ring-gray-900 ring-opacity-20' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      {/* Header with Checkbox */}
      <div className="flex items-start gap-3 mb-2">
        {/* Checkbox */}
        <label className="flex items-center cursor-pointer mt-0.5">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(action.id)}
            className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500"
          />
        </label>
        
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{sourceConfig.icon}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${impactConfig.bgColor} ${impactConfig.color}`}>
                {action.impact}
              </span>
            </div>
            <span className="text-xs text-gray-400">{sourceConfig.label}</span>
          </div>
        </div>
      </div>
      
      {/* Title */}
      <h4 className="text-sm font-semibold text-gray-900 mb-1 ml-7">
        {action.title}
      </h4>
      
      {/* Description */}
      <p className="text-xs text-gray-600 mb-3 ml-7">
        {action.description}
      </p>
      
      {/* Preview Toggle */}
      <button
        onClick={() => setShowPreview(!showPreview)}
        className="text-xs text-gray-500 hover:text-gray-700 mb-2 ml-7"
      >
        {showPreview ? '▼ Hide preview' : '▶ What will change?'}
      </button>
      
      {/* Preview Content */}
      {showPreview && (
        <div className="mb-3 ml-7 p-2 bg-gray-50 rounded text-xs text-gray-600 border-l-2 border-gray-300">
          {preview}
        </div>
      )}
      
      {/* Apply Button - only show if not in batch selection mode or no selection */}
      {!selectionMode && (
        <button
          onClick={() => onApply(action)}
          disabled={isApplying}
          className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-colors ml-0 ${
            isApplying
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-gray-900 text-white hover:bg-gray-800'
          }`}
        >
          {isApplying ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Applying...
            </span>
          ) : (
            'Apply Fix'
          )}
        </button>
      )}
    </div>
  )
}
