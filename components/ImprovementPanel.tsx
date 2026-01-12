'use client'

import { useState } from 'react'
import { useAnalysisStore } from '@/lib/analysisStore'
import { useWireframeStore } from '@/lib/store'
import { ImprovementAction } from '@/lib/improvementTypes'
import { WireframeScreen } from '@/lib/schema'
import { compileImprovementActions } from '@/lib/improvementCompiler'
import { FullAnalysis } from '@/lib/analysisTypes'
import ActionCard from './ActionCard'

export default function ImprovementPanel() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isBatchApplying, setIsBatchApplying] = useState(false)
  
  const { 
    actions, 
    analysis,
    applyingActionId, 
    setApplyingAction,
    removeAction,
    setActions,
    setAnalysis,
    setAllLoading,
    isAnalyzing,
  } = useAnalysisStore()
  
  const { screen, updateScreen } = useWireframeStore()
  
  const toggleSelect = (actionId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(actionId)) {
        next.delete(actionId)
      } else {
        next.add(actionId)
      }
      return next
    })
  }
  
  const selectAll = () => {
    setSelectedIds(new Set(actions.map(a => a.id)))
  }
  
  const selectNone = () => {
    setSelectedIds(new Set())
  }
  
  const handleApplySingle = async (action: ImprovementAction) => {
    await applyImprovements([action])
  }
  
  const handleApplySelected = async () => {
    const selectedActions = actions.filter(a => selectedIds.has(a.id))
    if (selectedActions.length === 0) return
    await applyImprovements(selectedActions)
  }
  
  const applyImprovements = async (actionsToApply: ImprovementAction[]) => {
    if (actionsToApply.length === 0) return
    
    setIsBatchApplying(true)
    let currentScreen = screen
    
    try {
      // Apply each improvement sequentially
      for (const action of actionsToApply) {
        setApplyingAction(action.id)
        
        const improveResponse = await fetch('/api/improve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schema: currentScreen,
            action,
          }),
        })
        
        const improveData = await improveResponse.json()
        
        if (!improveResponse.ok) {
          console.error(`Failed to apply: ${action.title}`, improveData.error)
          continue // Skip failed ones, continue with others
        }
        
        currentScreen = improveData.screen as WireframeScreen
        removeAction(action.id)
      }
      
      // Update the final screen
      updateScreen(currentScreen)
      setSelectedIds(new Set())
      
      // Re-run analysis
      setAllLoading(true)
      
      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Analyze this wireframe for improvements',
          schema: currentScreen,
        }),
      })
      
      const analyzeData = await analyzeResponse.json()
      
      if (analyzeResponse.ok && analyzeData.analysis) {
        const newAnalysis = analyzeData.analysis as FullAnalysis
        setAnalysis(newAnalysis)
        
        const newActions = compileImprovementActions({
          critique: newAnalysis.critique,
          mvpVariants: newAnalysis.mvpVariants,
          flow: newAnalysis.flow,
          missingStates: newAnalysis.missingStates,
          schema: currentScreen,
        })
        setActions(newActions)
      }
    } catch (error) {
      console.error('Failed to apply improvements:', error)
    } finally {
      setApplyingAction(null)
      setAllLoading(false)
      setIsBatchApplying(false)
    }
  }
  
  const selectionMode = selectedIds.size > 0
  
  // Show loading state
  if (isAnalyzing && actions.length === 0) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-24 bg-gray-200 rounded-lg" />
          <div className="h-24 bg-gray-200 rounded-lg" />
          <div className="h-24 bg-gray-200 rounded-lg" />
        </div>
        <p className="text-sm text-gray-500 text-center">Compiling improvements...</p>
      </div>
    )
  }
  
  // Empty state
  if (!analysis && actions.length === 0) {
    return (
      <div className="p-4 text-center">
        <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">🎯</span>
        </div>
        <h3 className="text-sm font-medium text-gray-700 mb-1">No improvements yet</h3>
        <p className="text-xs text-gray-500">
          Generate a wireframe to see actionable improvements
        </p>
      </div>
    )
  }
  
  // All done state
  if (actions.length === 0 && analysis) {
    return (
      <div className="p-4 text-center">
        <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">✓</span>
        </div>
        <h3 className="text-sm font-medium text-gray-700 mb-1">Looking good!</h3>
        <p className="text-xs text-gray-500">
          No more improvements detected. Your wireframe is solid.
        </p>
      </div>
    )
  }
  
  // Group actions by impact
  const highImpact = actions.filter(a => a.impact === 'high')
  const mediumImpact = actions.filter(a => a.impact === 'medium')
  const lowImpact = actions.filter(a => a.impact === 'low')
  
  return (
    <div className="flex flex-col h-full">
      {/* Header with Selection Controls */}
      <div className="p-4 border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              {actions.length} improvement{actions.length !== 1 ? 's' : ''} available
            </h3>
            <p className="text-xs text-gray-500">
              {selectedIds.size > 0 
                ? `${selectedIds.size} selected` 
                : 'Select to batch apply'}
            </p>
          </div>
        </div>
        
        {/* Selection Toolbar */}
        <div className="flex items-center gap-2">
          <button
            onClick={selectAll}
            className="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100"
          >
            Select All
          </button>
          <button
            onClick={selectNone}
            className="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100"
          >
            Clear
          </button>
          <div className="flex-1" />
          {selectedIds.size > 0 && (
            <button
              onClick={handleApplySelected}
              disabled={isBatchApplying}
              className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isBatchApplying ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Applying...
                </span>
              ) : (
                `Apply ${selectedIds.size} Selected`
              )}
            </button>
          )}
        </div>
      </div>
      
      {/* Action List */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* High Impact */}
        {highImpact.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-red-700 uppercase mb-2 flex items-center gap-1">
              <span className="w-2 h-2 bg-red-500 rounded-full" />
              High Impact ({highImpact.length})
            </h4>
            <div className="space-y-3">
              {highImpact.map(action => (
                <ActionCard
                  key={action.id}
                  action={action}
                  isApplying={applyingActionId === action.id}
                  isSelected={selectedIds.has(action.id)}
                  onApply={handleApplySingle}
                  onToggleSelect={toggleSelect}
                  selectionMode={selectionMode}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Medium Impact */}
        {mediumImpact.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-yellow-700 uppercase mb-2 flex items-center gap-1">
              <span className="w-2 h-2 bg-yellow-500 rounded-full" />
              Medium Impact ({mediumImpact.length})
            </h4>
            <div className="space-y-3">
              {mediumImpact.map(action => (
                <ActionCard
                  key={action.id}
                  action={action}
                  isApplying={applyingActionId === action.id}
                  isSelected={selectedIds.has(action.id)}
                  onApply={handleApplySingle}
                  onToggleSelect={toggleSelect}
                  selectionMode={selectionMode}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Low Impact */}
        {lowImpact.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-600 uppercase mb-2 flex items-center gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full" />
              Low Impact ({lowImpact.length})
            </h4>
            <div className="space-y-3">
              {lowImpact.map(action => (
                <ActionCard
                  key={action.id}
                  action={action}
                  isApplying={applyingActionId === action.id}
                  isSelected={selectedIds.has(action.id)}
                  onApply={handleApplySingle}
                  onToggleSelect={toggleSelect}
                  selectionMode={selectionMode}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
