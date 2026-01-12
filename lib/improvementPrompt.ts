import { WireframeScreen } from './schema'
import { ImprovementAction } from './improvementTypes'

// ============================================
// IMPROVEMENT PROMPT GENERATOR
// ============================================

export const IMPROVEMENT_SYSTEM_PROMPT = `You are modifying an existing wireframe schema.

Your task is to apply ONE specific improvement to the wireframe.

Rules:
- Output ONLY valid JSON (the complete updated schema)
- Modify only what is necessary to apply the improvement
- Preserve the existing structure where possible
- Keep all IDs unique
- Do not add explanations or markdown
- Be surgical and precise

The schema format is:
{
  "id": "string",
  "name": "string", 
  "nodes": [WireframeNode...]
}

Each WireframeNode has:
- id: string
- type: "container" | "text" | "input" | "button" | "image" | "list"
- layout?: "vertical" | "horizontal" | "grid"
- label?: string
- placeholder?: string
- children?: WireframeNode[]`

export function generateImprovementPrompt(
    currentSchema: WireframeScreen,
    action: ImprovementAction
): string {
    return `Current wireframe schema:
${JSON.stringify(currentSchema, null, 2)}

---

Improvement to apply:
${action.instruction}

---

Return the complete updated schema JSON with this improvement applied.`
}

// ============================================
// PREVIEW GENERATOR
// ============================================

export function generateChangePreview(action: ImprovementAction): string {
    switch (action.source) {
        case 'missing_state':
            return `Will add new ${action.category?.toLowerCase() || 'state'} elements to the wireframe`
        case 'critique':
            if (action.category === 'MVP Cut') {
                return `Will remove or simplify the related UI elements`
            }
            return `Will modify the wireframe to address this risk`
        case 'flow':
            if (action.category === 'Dead End') {
                return `Will add navigation or action buttons to create an exit path`
            }
            return `Will add transition elements between screens`
        case 'mvp':
            return `Will remove this feature to reduce scope`
        default:
            return `Will update the wireframe schema`
    }
}
