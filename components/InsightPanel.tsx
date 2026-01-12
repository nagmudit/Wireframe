'use client'

import { useAnalysisStore } from '@/lib/analysisStore'
import ImprovementPanel from './ImprovementPanel'
import CritiquePanel from './CritiquePanel'
import MVPVariantsPanel from './MVPVariantsPanel'
import FlowPanel from './FlowPanel'
import MissingStatesPanel from './MissingStatesPanel'

type TabId = 'improve' | 'critique' | 'mvp' | 'flow' | 'missing'

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'improve', label: 'Improve', icon: '🎯' },
  { id: 'critique', label: 'Critique', icon: '⚠️' },
  { id: 'mvp', label: 'MVP', icon: '🚀' },
  { id: 'flow', label: 'Flow', icon: '🔀' },
  { id: 'missing', label: 'States', icon: '❓' },
]

export default function InsightPanel() {
  const { activeTab, setActiveTab, analysis, actions, isAnalyzing } = useAnalysisStore()
  
  // Count issues per tab for badges
  const getCounts = () => {
    return {
      improve: actions.length,
      critique: (analysis?.critique?.uxRisks?.length || 0) + 
                (analysis?.critique?.productRisks?.length || 0),
      mvp: analysis?.mvpVariants?.variants?.length || 0,
      flow: (analysis?.flow?.deadEnds?.length || 0) + 
            (analysis?.flow?.missingTransitions?.length || 0),
      missing: analysis?.missingStates?.missingStates?.length || 0,
    }
  }
  
  const counts = getCounts()
  
  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-800">Product Insights</h2>
        <p className="text-xs text-gray-500">
          {isAnalyzing ? 'Analyzing...' : actions.length > 0 ? `${actions.length} actions available` : 'AI-powered product thinking'}
        </p>
      </div>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-3 py-2 text-xs font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="flex items-center gap-1">
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {counts[tab.id] > 0 && (
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
                  tab.id === 'improve' ? 'bg-green-100 text-green-700' :
                  tab.id === 'critique' ? 'bg-red-100 text-red-700' :
                  tab.id === 'missing' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {counts[tab.id]}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      
      {/* Panel Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'improve' && <ImprovementPanel />}
        {activeTab === 'critique' && <CritiquePanel />}
        {activeTab === 'mvp' && <MVPVariantsPanel />}
        {activeTab === 'flow' && <FlowPanel />}
        {activeTab === 'missing' && <MissingStatesPanel />}
      </div>
      
      {/* Footer */}
      {analysis && (
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
          <p className="text-xs text-gray-400 text-center">
            Last analyzed: {new Date(analysis.timestamp).toLocaleTimeString()}
          </p>
        </div>
      )}
    </div>
  )
}
