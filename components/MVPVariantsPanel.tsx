'use client'

import { useState } from 'react'
import { useAnalysisStore } from '@/lib/analysisStore'
import { MVPVersion, BuildEffort } from '@/lib/analysisTypes'

function EffortBadge({ effort }: { effort: BuildEffort }) {
  const styles = {
    Low: 'bg-green-100 text-green-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    High: 'bg-red-100 text-red-700',
  }
  
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[effort]}`}>
      {effort} effort
    </span>
  )
}

function VersionTab({ 
  version, 
  active, 
  onClick 
}: { 
  version: MVPVersion
  active: boolean
  onClick: () => void 
}) {
  const colors = {
    V0: active ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200',
    V1: active ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    V2: active ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200',
  }
  
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-colors ${colors[version]}`}
    >
      {version}
    </button>
  )
}

export default function MVPVariantsPanel() {
  const [activeVersion, setActiveVersion] = useState<MVPVersion>('V0')
  const { analysis, loadingEngines } = useAnalysisStore()
  const mvpAnalysis = analysis?.mvpVariants
  
  if (loadingEngines.mvpVariants) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="flex gap-2">
            <div className="h-10 bg-gray-200 rounded flex-1" />
            <div className="h-10 bg-gray-200 rounded flex-1" />
            <div className="h-10 bg-gray-200 rounded flex-1" />
          </div>
          <div className="h-4 bg-gray-200 rounded w-2/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
        <p className="text-sm text-gray-500 text-center">Calculating scope cuts...</p>
      </div>
    )
  }
  
  if (!mvpAnalysis || !mvpAnalysis.variants) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p className="text-sm">Generate a wireframe to see MVP variants</p>
      </div>
    )
  }
  
  const currentVariant = mvpAnalysis.variants.find(v => v.name === activeVersion)
  
  return (
    <div className="p-4 space-y-4 overflow-auto">
      {/* Version Tabs */}
      <div className="flex gap-2">
        {(['V0', 'V1', 'V2'] as MVPVersion[]).map(v => (
          <VersionTab
            key={v}
            version={v}
            active={activeVersion === v}
            onClick={() => setActiveVersion(v)}
          />
        ))}
      </div>
      
      {currentVariant && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">{currentVariant.title}</h4>
              <p className="text-xs text-gray-500">{currentVariant.timeEstimate}</p>
            </div>
            <EffortBadge effort={currentVariant.estimatedBuildEffort} />
          </div>
          
          {/* Description */}
          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
            {currentVariant.description}
          </p>
          
          {/* Included Features */}
          {currentVariant.includedFeatures && currentVariant.includedFeatures.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold text-gray-600 uppercase mb-2">✓ Included</h5>
              <ul className="space-y-1">
                {currentVariant.includedFeatures.map((feature, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Excluded Features */}
          {currentVariant.excludedFeatures && currentVariant.excludedFeatures.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold text-gray-600 uppercase mb-2">✗ Cut</h5>
              <ul className="space-y-2">
                {currentVariant.excludedFeatures.map((item, i) => (
                  <li key={i} className="text-sm bg-red-50 p-2 rounded border border-red-100">
                    <span className="text-red-700 line-through">{item.feature}</span>
                    <p className="text-xs text-red-600 mt-0.5">↳ {item.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Rationale */}
          <div className="pt-2 border-t border-gray-200">
            <h5 className="text-xs font-semibold text-gray-600 uppercase mb-1">Rationale</h5>
            <p className="text-sm text-gray-600 italic">{currentVariant.rationale}</p>
          </div>
        </>
      )}
      
      {/* Overall Recommendation */}
      {mvpAnalysis.recommendation && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="text-xs font-semibold text-blue-800 uppercase mb-1">💡 Recommendation</h5>
          <p className="text-sm text-blue-700">{mvpAnalysis.recommendation}</p>
        </div>
      )}
    </div>
  )
}
