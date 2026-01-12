import { z } from 'zod'

// ============================================
// WIREFRAME NODE TYPES
// ============================================

export const NodeTypes = ['container', 'text', 'input', 'button', 'image', 'list'] as const
export type NodeType = typeof NodeTypes[number]

export const LayoutTypes = ['vertical', 'horizontal', 'grid'] as const
export type LayoutType = typeof LayoutTypes[number]

// ============================================
// ZOD SCHEMAS
// ============================================

export const WireframeNodeSchema: z.ZodType<WireframeNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    type: z.enum(NodeTypes),
    layout: z.enum(LayoutTypes).optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    label: z.string().optional(),
    placeholder: z.string().optional(),
    children: z.array(WireframeNodeSchema).optional(),
  })
)

export const WireframeScreenSchema = z.object({
  id: z.string(),
  name: z.string(),
  nodes: z.array(WireframeNodeSchema),
})

// ============================================
// TYPESCRIPT TYPES
// ============================================

export type WireframeNode = {
  id: string
  type: NodeType
  layout?: LayoutType
  width?: number
  height?: number
  label?: string
  placeholder?: string
  children?: WireframeNode[]
}

export type WireframeScreen = {
  id: string
  name: string
  nodes: WireframeNode[]
}

// ============================================
// UTILITIES
// ============================================

export function validateSchema(data: unknown): WireframeScreen | null {
  const result = WireframeScreenSchema.safeParse(data)
  if (result.success) {
    return result.data
  }
  console.error('Schema validation failed:', result.error)
  return null
}

export function createEmptyScreen(name: string = 'Untitled'): WireframeScreen {
  return {
    id: `screen-${Date.now()}`,
    name,
    nodes: [],
  }
}
