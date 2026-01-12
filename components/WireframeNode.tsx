'use client'

import { WireframeNode as WireframeNodeType } from '@/lib/schema'
import { getNodeStyles, getLayoutClasses } from '@/lib/renderer'

interface WireframeNodeProps {
  node: WireframeNodeType
}

export default function WireframeNode({ node }: WireframeNodeProps) {
  const styles = getNodeStyles(node)
  
  // Render based on node type
  switch (node.type) {
    case 'container':
      return (
        <div className={styles.containerClass}>
          {node.children?.map((child) => (
            <WireframeNode key={child.id} node={child} />
          ))}
        </div>
      )
    
    case 'text':
      return <p className={styles.containerClass}>{node.label || 'Text'}</p>
    
    case 'input':
      return (
        <div className={styles.containerClass}>
          {node.label && (
            <label className={styles.labelClass}>{node.label}</label>
          )}
          <div className="w-full h-10 bg-white border border-gray-300 rounded px-3 flex items-center">
            <span className="text-gray-400 text-sm">
              {node.placeholder || node.label || 'Input'}
            </span>
          </div>
        </div>
      )
    
    case 'button':
      return (
        <div className={styles.containerClass}>
          {node.label || 'Button'}
        </div>
      )
    
    case 'image':
      return (
        <div 
          className={styles.containerClass}
          style={{
            width: node.width ? `${node.width}px` : '100%',
            height: node.height ? `${node.height}px` : undefined,
          }}
        >
          <div className="flex flex-col items-center gap-1">
            <svg
              className="w-8 h-8 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className={styles.labelClass}>
              {node.label || 'Image'}
            </span>
          </div>
        </div>
      )
    
    case 'list':
      return (
        <div className={styles.containerClass}>
          {node.children && node.children.length > 0 ? (
            node.children.map((child) => (
              <div key={child.id} className="p-3">
                <WireframeNode node={child} />
              </div>
            ))
          ) : (
            // Default list items if no children
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-2 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))
          )}
        </div>
      )
    
    default:
      return (
        <div className="border border-dashed border-gray-300 p-2 text-gray-400 text-xs">
          Unknown: {node.type}
        </div>
      )
  }
}
