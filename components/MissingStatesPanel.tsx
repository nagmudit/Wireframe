'use client'

import { useAnalysisStore } from '@/lib/analysisStore'
import { MissingStateType } from '@/lib/analysisTypes'

function StateBadge({ type }: { type: MissingStateType }) {
  const styles: Record<MissingStateType, string> = {
    empty: 'bg-gray-100 text-gray-700',
    error: 'bg-red-100 text-red-700',
    loading: 'bg-blue-100 text-blue-700',
    confirmation: 'bg-green-100 text-green-700',
    permission: 'bg-purple-100 text-purple-700',
    offline: 'bg-orange-100 text-orange-700',
    timeout: 'bg-yellow-100 text-yellow-700',
  }
  
  const icons: Record<MissingStateType, string> = {
    empty: '○',
    error: '✗',
    loading: '↻',
    confirmation: '✓',
    permission: '🔒',
    offline: '📵',
    timeout: '⏱',
  }
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${styles[type]}`}>
      {icons[type]} {type}
    </span>
  )
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    'must-have': 'bg-red-500 text-white',
    'should-have': 'bg-yellow-500 text-white',
    'nice-to-have': 'bg-gray-400 text-white',
  }
  
  return (
    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${styles[priority] || 'bg-gray-200'}`}>
      {priority}
    </span>
  )
}

function CoverageIndicator({ label, covered }: { label: string; covered: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${covered ? 'bg-green-500' : 'bg-red-500'}`} />
      <span className={`text-xs ${covered ? 'text-gray-600' : 'text-red-600 font-medium'}`}>
        {label}
      </span>
    </div>
  )
}

export default function MissingStatesPanel() {
  const { analysis, loadingEngines } = useAnalysisStore()
  const report = analysis?.missingStates
  
  if (loadingEngines.missingStates) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-16 bg-gray-200 rounded" />
          <div className="h-16 bg-gray-200 rounded" />
        </div>
        <p className="text-sm text-gray-500 text-center">Finding missing states...</p>
      </div>
    )
  }
  
  if (!report) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p className="text-sm">Generate a wireframe to see missing states</p>
      </div>
    )
  }
  
  const mustHave = report.missingStates?.filter(s => s.priority === 'must-have') || []
  const shouldHave = report.missingStates?.filter(s => s.priority === 'should-have') || []
  const niceToHave = report.missingStates?.filter(s => s.priority === 'nice-to-have') || []
  
  return (
    <div className="p-4 space-y-6 overflow-auto">
      {/* Coverage Summary */}
      {report.coverage && (
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <h4 className="text-xs font-semibold text-gray-600 uppercase mb-2">Coverage Check</h4>
          <div className="grid grid-cols-2 gap-2">
            <CoverageIndicator label="Empty states" covered={report.coverage.hasEmptyStates} />
            <CoverageIndicator label="Error states" covered={report.coverage.hasErrorStates} />
            <CoverageIndicator label="Loading states" covered={report.coverage.hasLoadingStates} />
            <CoverageIndicator label="Confirmations" covered={report.coverage.hasConfirmationStates} />
          </div>
        </div>
      )}
      
      {/* Must Have */}
      {mustHave.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            Must Have ({mustHave.length})
          </h4>
          <div className="space-y-2">
            {mustHave.map((state, i) => (
              <div key={i} className="p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <StateBadge type={state.type} />
                  <PriorityBadge priority={state.priority} />
                </div>
                <p className="text-sm text-gray-800 font-medium mt-1">{state.context}</p>
                <p className="text-xs text-gray-600 mt-0.5">{state.description}</p>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  📄 {state.suggestedScreenName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Should Have */}
      {shouldHave.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-yellow-700 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full" />
            Should Have ({shouldHave.length})
          </h4>
          <div className="space-y-2">
            {shouldHave.map((state, i) => (
              <div key={i} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <StateBadge type={state.type} />
                  <PriorityBadge priority={state.priority} />
                </div>
                <p className="text-sm text-gray-800 font-medium mt-1">{state.context}</p>
                <p className="text-xs text-gray-600 mt-0.5">{state.description}</p>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  📄 {state.suggestedScreenName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Nice to Have */}
      {niceToHave.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-gray-400 rounded-full" />
            Nice to Have ({niceToHave.length})
          </h4>
          <div className="space-y-2">
            {niceToHave.map((state, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <StateBadge type={state.type} />
                </div>
                <p className="text-sm text-gray-800 font-medium mt-1">{state.context}</p>
                <p className="text-xs text-gray-600 mt-0.5">{state.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* All Good */}
      {(!report.missingStates || report.missingStates.length === 0) && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            ✓ No critical missing states detected (unusual - double check manually)
          </p>
        </div>
      )}
    </div>
  )
}
