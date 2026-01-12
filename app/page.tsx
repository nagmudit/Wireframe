'use client'

import PromptInput from '@/components/PromptInput'
import WireframeCanvas from '@/components/WireframeCanvas'
import Toolbar from '@/components/Toolbar'
import InsightPanel from '@/components/InsightPanel'

export default function Home() {
  return (
    <div className="h-screen flex bg-gray-50">
      {/* Left Panel - Prompt Input */}
      <div className="w-80 h-full border-r border-gray-200 bg-white flex flex-col shrink-0">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-lg font-semibold text-gray-800">Product AI</h1>
          <p className="text-xs text-gray-500">Your opinionated product partner</p>
        </div>
        
        {/* Prompt Input Area */}
        <div className="flex-1 p-4 overflow-auto">
          <PromptInput />
        </div>
      </div>

      {/* Center Panel - Canvas */}
      <div className="flex-1 h-full flex flex-col min-w-0">
        {/* Canvas Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-sm font-medium text-gray-600">Wireframe Preview</h2>
        </div>
        
        {/* Canvas Area */}
        <div className="flex-1 bg-gray-100 overflow-auto">
          <WireframeCanvas />
        </div>
        
        {/* Toolbar */}
        <Toolbar />
      </div>

      {/* Right Panel - Insights (THE CORE VALUE) */}
      <div className="w-96 h-full border-l border-gray-200 shrink-0">
        <InsightPanel />
      </div>
    </div>
  )
}
