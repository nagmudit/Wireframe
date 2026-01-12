// ============================================
// PRODUCT CRITIQUE TYPES
// ============================================

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical'

export interface ProductCritique {
    complexityScore: number // 1-10
    overallAssessment: string
    uxRisks: {
        risk: string
        severity: SeverityLevel
        recommendation: string
    }[]
    productRisks: {
        risk: string
        severity: SeverityLevel
        assumption: string
    }[]
    mvpWarnings: string[]
    recommendations: string[]
}

// ============================================
// MVP VARIANTS TYPES
// ============================================

export type MVPVersion = 'V0' | 'V1' | 'V2'
export type BuildEffort = 'Low' | 'Medium' | 'High'

export interface MVPVariant {
    name: MVPVersion
    title: string
    description: string
    includedFeatures: string[]
    excludedFeatures: {
        feature: string
        reason: string
    }[]
    rationale: string
    estimatedBuildEffort: BuildEffort
    timeEstimate: string
}

export interface MVPVariantsAnalysis {
    variants: MVPVariant[]
    recommendation: string
}

// ============================================
// FLOW ANALYSIS TYPES
// ============================================

export interface FlowNode {
    id: string
    name: string
    type: 'entry' | 'screen' | 'decision' | 'action' | 'exit' | 'error'
}

export interface FlowTransition {
    from: string
    to: string
    label?: string
    isFailurePath?: boolean
}

export interface UserFlow {
    entryPoints: string[]
    primaryPath: string[]
    alternatePaths: {
        name: string
        path: string[]
    }[]
    failurePaths: {
        trigger: string
        path: string[]
    }[]
    deadEnds: {
        screen: string
        issue: string
    }[]
    missingTransitions: {
        from: string
        expectedTo: string
        reason: string
    }[]
}

// ============================================
// MISSING STATES TYPES
// ============================================

export type MissingStateType =
    | 'empty'
    | 'error'
    | 'loading'
    | 'confirmation'
    | 'permission'
    | 'offline'
    | 'timeout'

export interface MissingState {
    type: MissingStateType
    context: string
    description: string
    suggestedScreenName: string
    priority: 'must-have' | 'should-have' | 'nice-to-have'
}

export interface MissingStateReport {
    missingStates: MissingState[]
    coverage: {
        hasEmptyStates: boolean
        hasErrorStates: boolean
        hasLoadingStates: boolean
        hasConfirmationStates: boolean
    }
}

// ============================================
// COMBINED ANALYSIS
// ============================================

export interface FullAnalysis {
    critique: ProductCritique | null
    mvpVariants: MVPVariantsAnalysis | null
    flow: UserFlow | null
    missingStates: MissingStateReport | null
    timestamp: string
}
