'use client'

import { useWireframeStore } from '@/lib/store'
import WireframeNode from './WireframeNode'

export default function WireframeCanvas() {
  const { screen } = useWireframeStore()

  if (screen.nodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-xl flex items-center justify-center">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">
            No wireframe yet
          </h3>
          <p className="text-sm text-gray-500">
            Describe a screen or flow in the prompt box to generate your first wireframe
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto p-6">
      {/* Screen Header */}
      <div className="mb-4 pb-2 border-b border-gray-200">
        <h2 className="text-sm font-medium text-gray-600">{screen.name}</h2>
        <p className="text-xs text-gray-400">ID: {screen.id}</p>
      </div>
      
      {/* Wireframe Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm min-h-96">
        <div className="space-y-4">
          {screen.nodes.map((node) => (
            <WireframeNode key={node.id} node={node} />
          ))}
        </div>
      </div>
    </div>
  )
}
