import {
    ImprovementAction,
    generateActionId,
    sortActions
} from './improvementTypes'
import {
    ProductCritique,
    MVPVariantsAnalysis,
    UserFlow,
    MissingStateReport
} from './analysisTypes'
import { WireframeScreen } from './schema'

// ============================================
// COMPILE CRITIQUE INTO ACTIONS
// ============================================

function compileCritiqueActions(critique: ProductCritique | null): ImprovementAction[] {
    if (!critique) return []

    const actions: ImprovementAction[] = []

    // UX Risks
    critique.uxRisks?.forEach((risk, i) => {
        actions.push({
            id: generateActionId('critique', i),
            source: 'critique',
            title: risk.risk,
            description: risk.recommendation,
            impact: risk.severity === 'critical' ? 'high' : risk.severity === 'high' ? 'high' : risk.severity === 'medium' ? 'medium' : 'low',
            appliesTo: [],
            instruction: `Fix UX risk: ${risk.risk}. Apply this change: ${risk.recommendation}`,
            category: 'UX Risk',
        })
    })

    // Product Risks
    critique.productRisks?.forEach((risk, i) => {
        actions.push({
            id: generateActionId('critique', 100 + i),
            source: 'critique',
            title: risk.risk,
            description: `Assumption: ${risk.assumption}`,
            impact: risk.severity === 'critical' ? 'high' : risk.severity === 'high' ? 'high' : 'medium',
            appliesTo: [],
            instruction: `Address product risk: ${risk.risk}. The current assumption "${risk.assumption}" may be wrong. Simplify or remove the affected elements.`,
            category: 'Product Risk',
        })
    })

    // MVP Warnings → Actions to remove
    critique.mvpWarnings?.forEach((warning, i) => {
        actions.push({
            id: generateActionId('critique', 200 + i),
            source: 'critique',
            title: `Remove: ${warning}`,
            description: 'This feature is not needed for MVP',
            impact: 'high',
            appliesTo: [],
            instruction: `Remove this feature from the wireframe: ${warning}. It is not needed for MVP. Delete or simplify the related UI elements.`,
            category: 'MVP Cut',
        })
    })

    return actions
}

// ============================================
// COMPILE MVP VARIANTS INTO ACTIONS
// ============================================

function compileMVPActions(mvpAnalysis: MVPVariantsAnalysis | null): ImprovementAction[] {
    if (!mvpAnalysis?.variants) return []

    const actions: ImprovementAction[] = []

    // Get V0 variant (most aggressive cuts)
    const v0 = mvpAnalysis.variants.find(v => v.name === 'V0')

    v0?.excludedFeatures?.forEach((item, i) => {
        actions.push({
            id: generateActionId('mvp', i),
            source: 'mvp',
            title: `Cut: ${item.feature}`,
            description: item.reason,
            impact: 'medium',
            appliesTo: [],
            instruction: `Remove this feature to reduce MVP scope: ${item.feature}. Reason: ${item.reason}. Delete or hide the related UI elements.`,
            category: 'V0 Scope',
        })
    })

    return actions
}

// ============================================
// COMPILE FLOW ISSUES INTO ACTIONS
// ============================================

function compileFlowActions(flow: UserFlow | null): ImprovementAction[] {
    if (!flow) return []

    const actions: ImprovementAction[] = []

    // Dead ends
    flow.deadEnds?.forEach((deadEnd, i) => {
        actions.push({
            id: generateActionId('flow', i),
            source: 'flow',
            title: `Fix dead end: ${deadEnd.screen}`,
            description: deadEnd.issue,
            impact: 'high',
            appliesTo: [deadEnd.screen],
            instruction: `Fix the dead end at "${deadEnd.screen}". Issue: ${deadEnd.issue}. Add a clear next action or navigation path for users.`,
            category: 'Dead End',
        })
    })

    // Missing transitions
    flow.missingTransitions?.forEach((missing, i) => {
        actions.push({
            id: generateActionId('flow', 100 + i),
            source: 'flow',
            title: `Add transition: ${missing.from} → ${missing.expectedTo}`,
            description: missing.reason,
            impact: 'medium',
            appliesTo: [missing.from],
            instruction: `Add a transition from "${missing.from}" to "${missing.expectedTo}". Reason: ${missing.reason}. Add a button, link, or navigation element.`,
            category: 'Missing Transition',
        })
    })

    return actions
}

// ============================================
// COMPILE MISSING STATES INTO ACTIONS
// ============================================

function compileMissingStateActions(report: MissingStateReport | null): ImprovementAction[] {
    if (!report?.missingStates) return []

    const actions: ImprovementAction[] = []

    report.missingStates.forEach((state, i) => {
        const impact = state.priority === 'must-have' ? 'high' : state.priority === 'should-have' ? 'medium' : 'low'

        actions.push({
            id: generateActionId('missing_state', i),
            source: 'missing_state',
            title: `Add ${state.type} state: ${state.context}`,
            description: state.description,
            impact,
            appliesTo: [],
            instruction: `Add a ${state.type} state for: ${state.context}. ${state.description}. Create a new screen or add elements to show this state. Suggested name: ${state.suggestedScreenName}`,
            category: `${state.type.charAt(0).toUpperCase() + state.type.slice(1)} State`,
        })
    })

    return actions
}

// ============================================
// MAIN COMPILER
// ============================================

export interface CompileActionsInput {
    critique: ProductCritique | null
    mvpVariants: MVPVariantsAnalysis | null
    flow: UserFlow | null
    missingStates: MissingStateReport | null
    schema: WireframeScreen
}

export function compileImprovementActions(input: CompileActionsInput): ImprovementAction[] {
    const allActions: ImprovementAction[] = [
        ...compileMissingStateActions(input.missingStates),
        ...compileCritiqueActions(input.critique),
        ...compileFlowActions(input.flow),
        ...compileMVPActions(input.mvpVariants),
    ]

    // Remove duplicates by similar titles
    const seen = new Set<string>()
    const deduplicated = allActions.filter(action => {
        const key = action.title.toLowerCase().slice(0, 50)
        if (seen.has(key)) return false
        seen.add(key)
        return true
    })

    return sortActions(deduplicated)
}
