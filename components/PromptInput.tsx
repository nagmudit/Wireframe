'use client'

import { useState, useRef, useEffect } from 'react'
import { useWireframeStore } from '@/lib/store'
import { useAnalysisStore } from '@/lib/analysisStore'
import { WireframeScreen } from '@/lib/schema'
import { FullAnalysis } from '@/lib/analysisTypes'
import { compileImprovementActions } from '@/lib/improvementCompiler'

interface PromptEntry {
  id: string
  prompt: string
  timestamp: Date
}

export default function PromptInput() {
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState<PromptEntry[]>([])
  const [isMac, setIsMac] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const { screen, updateScreen, isLoading, setLoading, setError, error } = useWireframeStore()
  const { setAnalysis, setActions, setAllLoading: setAnalysisLoading, reset: resetAnalysis } = useAnalysisStore()

  // Detect platform after mount to avoid hydration mismatch
  useEffect(() => {
    setIsMac(navigator.platform.includes('Mac'))
  }, [])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [prompt])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || isLoading) return

    setLoading(true)
    setError(null)
    resetAnalysis()

    try {
      // Step 1: Generate wireframe
      const hasExistingSchema = screen.nodes.length > 0

      const generateResponse = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          existingSchema: hasExistingSchema ? screen : undefined,
        }),
      })

      const generateData = await generateResponse.json()

      if (!generateResponse.ok) {
        throw new Error(generateData.error || 'Failed to generate wireframe')
      }

      const newScreen = generateData.screen as WireframeScreen
      updateScreen(newScreen)

      // Add to history
      setHistory((prev) => [
        { id: Date.now().toString(), prompt: prompt.trim(), timestamp: new Date() },
        ...prev,
      ])

      setPrompt('')
      setLoading(false)

      // Step 2: Run analysis in background
      setAnalysisLoading(true)
      
      try {
        const analyzeResponse = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt.trim(),
            schema: newScreen,
          }),
        })

        const analyzeData = await analyzeResponse.json()

        if (analyzeResponse.ok && analyzeData.analysis) {
          const analysisResult = analyzeData.analysis as FullAnalysis
          setAnalysis(analysisResult)
          
          // Step 3: Compile improvement actions
          const actions = compileImprovementActions({
            critique: analysisResult.critique,
            mvpVariants: analysisResult.mvpVariants,
            flow: analysisResult.flow,
            missingStates: analysisResult.missingStates,
            schema: newScreen,
          })
          setActions(actions)
        }
      } catch (analyzeError) {
        console.error('Analysis failed:', analyzeError)
        // Don't show error to user, analysis is secondary
      } finally {
        setAnalysisLoading(false)
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Prompt Form */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your screen or request changes..."
            className="w-full min-h-24 max-h-48 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent bg-white text-gray-800 placeholder-gray-400"
            disabled={isLoading}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {isMac ? '⌘' : 'Ctrl'} + Enter
          </div>
        </div>
        <button
          type="submit"
          disabled={!prompt.trim() || isLoading}
          className="mt-3 w-full py-3 px-4 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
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
              Generating...
            </span>
          ) : screen.nodes.length > 0 ? (
            'Apply Changes'
          ) : (
            'Generate Wireframe'
          )}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* History */}
      <div className="flex-1 overflow-auto">
        <h3 className="text-sm font-medium text-gray-600 mb-2">History</h3>
        {history.length === 0 ? (
          <p className="text-sm text-gray-400 italic">No prompts yet</p>
        ) : (
          <ul className="space-y-2">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setPrompt(entry.prompt)}
              >
                <p className="line-clamp-2">{entry.prompt}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {entry.timestamp.toLocaleTimeString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
