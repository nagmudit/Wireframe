'use client'

import { useState } from 'react'
import { useWireframeStore } from '@/lib/store'

export default function Toolbar() {
  const [showJson, setShowJson] = useState(false)
  const { screen, undo, redo, reset, canUndo, canRedo } = useWireframeStore()

  const handleExportJson = () => {
    const json = JSON.stringify(screen, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${screen.id || 'wireframe'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="border-t border-gray-200 bg-white">
      {/* Toolbar Buttons */}
      <div className="flex items-center gap-2 p-3">
        <button
          onClick={undo}
          disabled={!canUndo()}
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Undo"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
        </button>
        
        <button
          onClick={redo}
          disabled={!canRedo()}
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Redo"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
          </svg>
        </button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        <button
          onClick={() => setShowJson(!showJson)}
          className={`p-2 rounded transition-colors ${showJson ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
          title="Toggle JSON View"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
        </button>

        <button
          onClick={handleExportJson}
          disabled={screen.nodes.length === 0}
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Export JSON"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>

        <div className="flex-1" />

        <button
          onClick={reset}
          disabled={screen.nodes.length === 0}
          className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Reset
        </button>
      </div>

      {/* JSON View Panel */}
      {showJson && (
        <div className="border-t border-gray-200 p-4 max-h-64 overflow-auto bg-gray-50">
          <pre className="text-xs text-gray-700 font-mono whitespace-pre-wrap">
            {JSON.stringify(screen, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
