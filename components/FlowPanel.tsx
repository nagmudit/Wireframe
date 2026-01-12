'use client'

import { useAnalysisStore } from '@/lib/analysisStore'

export default function FlowPanel() {
  const { analysis, loadingEngines } = useAnalysisStore()
  const flow = analysis?.flow
  
  if (loadingEngines.flow) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-20 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
        <p className="text-sm text-gray-500 text-center">Mapping user flows...</p>
      </div>
    )
  }
  
  if (!flow) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p className="text-sm">Generate a wireframe to see flow analysis</p>
      </div>
    )
  }
  
  return (
    <div className="p-4 space-y-6 overflow-auto">
      {/* Entry Points */}
      {flow.entryPoints && flow.entryPoints.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">🚪 Entry Points</h4>
          <div className="flex flex-wrap gap-2">
            {flow.entryPoints.map((entry, i) => (
              <span key={i} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                {entry}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Primary Path */}
      {flow.primaryPath && flow.primaryPath.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">→ Primary Path</h4>
          <div className="flex flex-wrap items-center gap-1">
            {flow.primaryPath.map((step, i) => (
              <div key={i} className="flex items-center">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {step}
                </span>
                {i < flow.primaryPath.length - 1 && (
                  <span className="text-gray-400 mx-1">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Alternate Paths */}
      {flow.alternatePaths && flow.alternatePaths.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">↔ Alternate Paths</h4>
          <div className="space-y-2">
            {flow.alternatePaths.map((alt, i) => (
              <div key={i} className="p-2 bg-gray-50 rounded border border-gray-200">
                <p className="text-xs font-medium text-gray-600 mb-1">{alt.name}</p>
                <div className="flex flex-wrap items-center gap-1">
                  {alt.path.map((step, j) => (
                    <div key={j} className="flex items-center">
                      <span className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-xs rounded">
                        {step}
                      </span>
                      {j < alt.path.length - 1 && (
                        <span className="text-gray-400 mx-1 text-xs">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Failure Paths */}
      {flow.failurePaths && flow.failurePaths.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">⚠️ Failure Paths</h4>
          <div className="space-y-2">
            {flow.failurePaths.map((failure, i) => (
              <div key={i} className="p-2 bg-orange-50 rounded border border-orange-200">
                <p className="text-xs font-medium text-orange-700 mb-1">
                  Trigger: {failure.trigger}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {failure.path.map((step, j) => (
                    <div key={j} className="flex items-center">
                      <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 text-xs rounded">
                        {step}
                      </span>
                      {j < failure.path.length - 1 && (
                        <span className="text-orange-400 mx-1 text-xs">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Dead Ends */}
      {flow.deadEnds && flow.deadEnds.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">🔴 Dead Ends</h4>
          <div className="space-y-2">
            {flow.deadEnds.map((deadEnd, i) => (
              <div key={i} className="p-2 bg-red-50 rounded border border-red-200">
                <p className="text-sm font-medium text-red-700">{deadEnd.screen}</p>
                <p className="text-xs text-red-600">{deadEnd.issue}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Missing Transitions */}
      {flow.missingTransitions && flow.missingTransitions.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">❓ Missing Transitions</h4>
          <div className="space-y-2">
            {flow.missingTransitions.map((missing, i) => (
              <div key={i} className="p-2 bg-yellow-50 rounded border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <span className="font-medium">{missing.from}</span>
                  <span className="mx-2 text-yellow-500">→</span>
                  <span className="font-medium">{missing.expectedTo}</span>
                </p>
                <p className="text-xs text-yellow-700">{missing.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Empty State Check */}
      {(!flow.deadEnds || flow.deadEnds.length === 0) && 
       (!flow.missingTransitions || flow.missingTransitions.length === 0) && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            ✓ No obvious dead ends or missing transitions detected
          </p>
        </div>
      )}
    </div>
  )
}
