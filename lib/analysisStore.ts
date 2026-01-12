import { create } from 'zustand'
import { FullAnalysis, ProductCritique, MVPVariantsAnalysis, UserFlow, MissingStateReport } from './analysisTypes'
import { ImprovementAction } from './improvementTypes'

// ============================================
// STORE INTERFACE
// ============================================

interface AnalysisStore {
    // Analysis results
    analysis: FullAnalysis | null

    // Improvement actions (compiled from analysis)
    actions: ImprovementAction[]
    applyingActionId: string | null

    // Per-engine loading states
    isAnalyzing: boolean
    loadingEngines: {
        critique: boolean
        mvpVariants: boolean
        flow: boolean
        missingStates: boolean
    }

    // Error state
    error: string | null

    // Active tab in insight panel
    activeTab: 'improve' | 'critique' | 'mvp' | 'flow' | 'missing'

    // Actions
    setAnalysis: (analysis: FullAnalysis) => void
    setCritique: (critique: ProductCritique) => void
    setMVPVariants: (variants: MVPVariantsAnalysis) => void
    setFlow: (flow: UserFlow) => void
    setMissingStates: (report: MissingStateReport) => void
    setLoading: (engine: keyof AnalysisStore['loadingEngines'], loading: boolean) => void
    setAllLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    setActiveTab: (tab: AnalysisStore['activeTab']) => void

    // Improvement actions
    setActions: (actions: ImprovementAction[]) => void
    removeAction: (actionId: string) => void
    setApplyingAction: (actionId: string | null) => void

    reset: () => void
}

// ============================================
// INITIAL STATE
// ============================================

const initialLoadingState = {
    critique: false,
    mvpVariants: false,
    flow: false,
    missingStates: false,
}

// ============================================
// STORE IMPLEMENTATION
// ============================================

export const useAnalysisStore = create<AnalysisStore>((set) => ({
    analysis: null,
    actions: [],
    applyingActionId: null,
    isAnalyzing: false,
    loadingEngines: { ...initialLoadingState },
    error: null,
    activeTab: 'improve', // Default to improve tab now

    setAnalysis: (analysis) => set({ analysis, error: null }),

    setCritique: (critique) => set((state) => ({
        analysis: {
            ...state.analysis,
            critique,
            mvpVariants: state.analysis?.mvpVariants ?? null,
            flow: state.analysis?.flow ?? null,
            missingStates: state.analysis?.missingStates ?? null,
            timestamp: new Date().toISOString(),
        },
    })),

    setMVPVariants: (mvpVariants) => set((state) => ({
        analysis: {
            ...state.analysis,
            critique: state.analysis?.critique ?? null,
            mvpVariants,
            flow: state.analysis?.flow ?? null,
            missingStates: state.analysis?.missingStates ?? null,
            timestamp: new Date().toISOString(),
        },
    })),

    setFlow: (flow) => set((state) => ({
        analysis: {
            ...state.analysis,
            critique: state.analysis?.critique ?? null,
            mvpVariants: state.analysis?.mvpVariants ?? null,
            flow,
            missingStates: state.analysis?.missingStates ?? null,
            timestamp: new Date().toISOString(),
        },
    })),

    setMissingStates: (missingStates) => set((state) => ({
        analysis: {
            ...state.analysis,
            critique: state.analysis?.critique ?? null,
            mvpVariants: state.analysis?.mvpVariants ?? null,
            flow: state.analysis?.flow ?? null,
            missingStates,
            timestamp: new Date().toISOString(),
        },
    })),

    setLoading: (engine, loading) => set((state) => ({
        loadingEngines: {
            ...state.loadingEngines,
            [engine]: loading,
        },
        isAnalyzing: loading || Object.entries(state.loadingEngines)
            .filter(([key]) => key !== engine)
            .some(([, value]) => value),
    })),

    setAllLoading: (loading) => set({
        isAnalyzing: loading,
        loadingEngines: {
            critique: loading,
            mvpVariants: loading,
            flow: loading,
            missingStates: loading,
        },
    }),

    setError: (error) => set({ error }),

    setActiveTab: (activeTab) => set({ activeTab }),

    // Improvement actions
    setActions: (actions) => set({ actions }),

    removeAction: (actionId) => set((state) => ({
        actions: state.actions.filter(a => a.id !== actionId),
    })),

    setApplyingAction: (applyingActionId) => set({ applyingActionId }),

    reset: () => set({
        analysis: null,
        actions: [],
        applyingActionId: null,
        isAnalyzing: false,
        loadingEngines: { ...initialLoadingState },
        error: null,
    }),
}))
