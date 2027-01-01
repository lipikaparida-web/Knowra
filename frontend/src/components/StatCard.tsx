import type { LucideIcon } from 'lucide-react'

/** Props accepted by the StatCard component. */
export interface StatCardProps {
  label: string
  value: string
  helperText: string
  icon: LucideIcon
}

/**
 * Reusable card for displaying a single key metric (e.g., document count).
 * Because all data comes in via props, the same component can render any stat.
 */
function StatCard({ label, value, helperText, icon: Icon }: StatCardProps) {
  return (
    <article className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-charcoal-muted">{label}</p>
        <span
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-charcoal">
        {value}
      </p>
      <p className="mt-1.5 text-xs text-charcoal-subtle">{helperText}</p>
    </article>
  )
}

export default StatCard

