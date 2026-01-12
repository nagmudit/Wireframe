// ============================================
// IMPROVEMENT ACTION TYPES
// ============================================

export type ImprovementSource = 'critique' | 'mvp' | 'flow' | 'missing_state'
export type ImpactLevel = 'low' | 'medium' | 'high'

export interface ImprovementAction {
    id: string
    source: ImprovementSource
    title: string
    description: string
    impact: ImpactLevel
    appliesTo: string[] // screen IDs or node IDs
    instruction: string // LLM-ready instruction
    category?: string // grouping label
}

// ============================================
// SOURCE METADATA
// ============================================

export const SOURCE_CONFIG: Record<ImprovementSource, {
    label: string
    icon: string
    priority: number
}> = {
    missing_state: { label: 'Missing State', icon: '❓', priority: 1 },
    critique: { label: 'Product Risk', icon: '⚠️', priority: 2 },
    flow: { label: 'Flow Issue', icon: '🔀', priority: 3 },
    mvp: { label: 'Scope Cut', icon: '✂️', priority: 4 },
}

export const IMPACT_CONFIG: Record<ImpactLevel, {
    label: string
    color: string
    bgColor: string
    priority: number
}> = {
    high: { label: 'High Impact', color: 'text-red-700', bgColor: 'bg-red-100', priority: 1 },
    medium: { label: 'Medium', color: 'text-yellow-700', bgColor: 'bg-yellow-100', priority: 2 },
    low: { label: 'Low', color: 'text-gray-600', bgColor: 'bg-gray-100', priority: 3 },
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function generateActionId(source: ImprovementSource, index: number): string {
    return `${source}-${Date.now()}-${index}`
}

export function sortActions(actions: ImprovementAction[]): ImprovementAction[] {
    return [...actions].sort((a, b) => {
        // First by impact
        const impactDiff = IMPACT_CONFIG[a.impact].priority - IMPACT_CONFIG[b.impact].priority
        if (impactDiff !== 0) return impactDiff

        // Then by source priority
        return SOURCE_CONFIG[a.source].priority - SOURCE_CONFIG[b.source].priority
    })
}
