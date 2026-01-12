import { create } from 'zustand'
import { WireframeScreen, createEmptyScreen } from './schema'

// ============================================
// HISTORY STATE FOR UNDO/REDO
// ============================================

interface HistoryState {
    past: WireframeScreen[]
    present: WireframeScreen
    future: WireframeScreen[]
}

// ============================================
// STORE INTERFACE
// ============================================

interface WireframeStore {
    // Current screen state
    screen: WireframeScreen

    // History for undo/redo
    history: HistoryState

    // Loading state
    isLoading: boolean

    // Error state
    error: string | null

    // Actions
    setScreen: (screen: WireframeScreen) => void
    updateScreen: (screen: WireframeScreen) => void
    undo: () => void
    redo: () => void
    reset: () => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void

    // Computed
    canUndo: () => boolean
    canRedo: () => boolean
}

// ============================================
// STORE IMPLEMENTATION
// ============================================

const initialScreen = createEmptyScreen()

export const useWireframeStore = create<WireframeStore>((set, get) => ({
    screen: initialScreen,

    history: {
        past: [],
        present: initialScreen,
        future: [],
    },

    isLoading: false,
    error: null,

    // Set screen without adding to history (for initial load)
    setScreen: (screen) => {
        set({
            screen,
            history: {
                past: [],
                present: screen,
                future: [],
            },
        })
    },

    // Update screen with history tracking
    updateScreen: (screen) => {
        const { history } = get()
        set({
            screen,
            history: {
                past: [...history.past, history.present],
                present: screen,
                future: [], // Clear future on new action
            },
        })
    },

    undo: () => {
        const { history } = get()
        if (history.past.length === 0) return

        const previous = history.past[history.past.length - 1]
        const newPast = history.past.slice(0, -1)

        set({
            screen: previous,
            history: {
                past: newPast,
                present: previous,
                future: [history.present, ...history.future],
            },
        })
    },

    redo: () => {
        const { history } = get()
        if (history.future.length === 0) return

        const next = history.future[0]
        const newFuture = history.future.slice(1)

        set({
            screen: next,
            history: {
                past: [...history.past, history.present],
                present: next,
                future: newFuture,
            },
        })
    },

    reset: () => {
        const newScreen = createEmptyScreen()
        set({
            screen: newScreen,
            history: {
                past: [],
                present: newScreen,
                future: [],
            },
            error: null,
        })
    },

    setLoading: (isLoading) => set({ isLoading }),

    setError: (error) => set({ error }),

    canUndo: () => get().history.past.length > 0,

    canRedo: () => get().history.future.length > 0,
}))
