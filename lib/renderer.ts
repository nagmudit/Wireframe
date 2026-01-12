import { WireframeNode, LayoutType } from './schema'

// ============================================
// LAYOUT UTILITIES
// ============================================

export function getLayoutClasses(layout?: LayoutType): string {
    switch (layout) {
        case 'horizontal':
            return 'flex flex-row gap-4'
        case 'grid':
            return 'grid grid-cols-2 gap-4'
        case 'vertical':
        default:
            return 'flex flex-col gap-3'
    }
}

// ============================================
// NODE TYPE STYLES
// ============================================

export function getNodeStyles(node: WireframeNode): {
    containerClass: string
    labelClass: string
} {
    switch (node.type) {
        case 'container':
            return {
                containerClass: `border border-gray-300 bg-gray-50 p-4 rounded ${getLayoutClasses(node.layout)}`,
                labelClass: '',
            }

        case 'text':
            return {
                containerClass: 'text-gray-600 text-sm',
                labelClass: '',
            }

        case 'input':
            return {
                containerClass: 'w-full',
                labelClass: 'text-xs text-gray-500 mb-1',
            }

        case 'button':
            return {
                containerClass: 'border-2 border-gray-400 bg-gray-200 px-6 py-2 rounded font-medium text-gray-700 text-center',
                labelClass: '',
            }

        case 'image':
            return {
                containerClass: 'border border-gray-300 bg-gray-100 rounded flex items-center justify-center min-h-24',
                labelClass: 'text-gray-400 text-xs',
            }

        case 'list':
            return {
                containerClass: 'border border-gray-200 divide-y divide-gray-200 rounded',
                labelClass: '',
            }

        default:
            return {
                containerClass: 'border border-gray-200 p-2',
                labelClass: '',
            }
    }
}

// ============================================
// SIZE UTILITIES
// ============================================

export function getDimensions(node: WireframeNode): {
    width?: string
    height?: string
} {
    return {
        width: node.width ? `${node.width}px` : undefined,
        height: node.height ? `${node.height}px` : undefined,
    }
}
