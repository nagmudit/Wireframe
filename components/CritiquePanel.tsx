'use client'

import { useAnalysisStore } from '@/lib/analysisStore'
import { SeverityLevel } from '@/lib/analysisTypes'

function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const styles = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700',
  }
  
  const icons = {
    low: '○',
    medium: '⚠️',
    high: '❗',
    critical: '🔴',
  }
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${styles[severity]}`}>
      {icons[severity]} {severity}
    </span>
  )
}

function ComplexityMeter({ score }: { score: number }) {
  const getColor = (s: number) => {
    if (s <= 3) return 'bg-green-500'
    if (s <= 5) return 'bg-yellow-500'
    if (s <= 7) return 'bg-orange-500'
    return 'bg-red-500'
  }
  
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">Complexity Score</span>
        <span className="text-lg font-bold text-gray-900">{score}/10</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${getColor(score)} transition-all duration-500`}
          style={{ width: `${score * 10}%` }}
        />
      </div>
    </div>
  )
}

export default function CritiquePanel() {
  const { analysis, loadingEngines } = useAnalysisStore()
  const critique = analysis?.critique
  
  if (loadingEngines.critique) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-8 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
        <p className="text-sm text-gray-500 text-center">Analyzing product decisions...</p>
      </div>
    )
  }
  
  if (!critique) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p className="text-sm">Generate a wireframe to see product critique</p>
      </div>
    )
  }
  
  return (
    <div className="p-4 space-y-6 overflow-auto">
      {/* Complexity Score */}
      <ComplexityMeter score={critique.complexityScore} />
      
      {/* Overall Assessment */}
      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-sm text-gray-700 font-medium">{critique.overallAssessment}</p>
      </div>
      
      {/* UX Risks */}
      {critique.uxRisks && critique.uxRisks.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">UX Risks</h4>
          <div className="space-y-2">
            {critique.uxRisks.map((risk, i) => (
              <div key={i} className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-sm text-gray-800 font-medium">{risk.risk}</p>
                  <SeverityBadge severity={risk.severity} />
                </div>
                <p className="text-xs text-gray-600">→ {risk.recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Product Risks */}
      {critique.productRisks && critique.productRisks.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Product Risks</h4>
          <div className="space-y-2">
            {critique.productRisks.map((risk, i) => (
              <div key={i} className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-sm text-gray-800 font-medium">{risk.risk}</p>
                  <SeverityBadge severity={risk.severity} />
                </div>
                <p className="text-xs text-gray-500 italic">Assumption: {risk.assumption}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* MVP Warnings */}
      {critique.mvpWarnings && critique.mvpWarnings.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">🚫 Cut from MVP</h4>
          <ul className="space-y-1">
            {critique.mvpWarnings.map((warning, i) => (
              <li key={i} className="text-sm text-red-700 bg-red-50 px-3 py-2 rounded">
                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Recommendations */}
      {critique.recommendations && critique.recommendations.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Recommendations</h4>
          <ol className="space-y-2">
            {critique.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="shrink-0 w-5 h-5 bg-gray-800 text-white rounded-full flex items-center justify-center text-xs">
                  {i + 1}
                </span>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
