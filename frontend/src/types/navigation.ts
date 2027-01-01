import type { LucideIcon } from 'lucide-react'

/**
 * Union type of all pages available in the KNOWRA sidebar.
 * Using a string union instead of an enum keeps TypeScript simple
 * and compatible with `erasableSyntaxOnly` in tsconfig.app.json.
 */
export type PageId =
  | 'overview'
  | 'knowledge-base'
  | 'ai-tutor'
  | 'assessment-lab'
  | 'ai-quality-audit'

/** Represents a single link in the left Sidebar navigation. */
export interface NavItem {
  id: PageId
  label: string
  description: string
  icon: LucideIcon
}

/** Represents a single metric displayed inside a StatCard. */
export interface StatItem {
  id: string
  label: string
  value: string
  helperText: string
  icon: LucideIcon
}

/** Represents a platform module displayed inside a ModuleCard. */
export interface ModuleItem {
  id: Exclude<PageId, 'overview'>
  title: string
  category: string
  description: string
  metricLabel: string
  status: 'Ready' | 'Preview' | 'Planned'
  icon: LucideIcon
}

