import { ArrowUpRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/** Props accepted by the ModuleCard component. */
export interface ModuleCardProps {
  title: string
  category: string
  description: string
  metricLabel: string
  status: 'Ready' | 'Preview' | 'Planned'
  icon: LucideIcon
  /** Called when the user clicks the card to open the module preview. */
  onSelect: () => void
}

/**
 * Reusable card representing one of KNOWRA's core learning modules.
 * Clicking the card notifies the parent component through the `onSelect` callback.
 */
function ModuleCard({
  title,
  category,
  description,
  metricLabel,
  status,
  icon: Icon,
  onSelect,
}: ModuleCardProps) {
  const isHighlighted = status === 'Ready' || status === 'Preview'

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex h-full w-full flex-col rounded-xl border border-border bg-surface p-6 text-left transition-all hover:border-accent-border hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <div className="flex w-full items-start justify-between gap-4">
        <span
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted text-charcoal transition-colors group-hover:border-accent-border group-hover:bg-accent-soft group-hover:text-accent"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </span>

        <span
          className={
            isHighlighted
              ? 'rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent'
              : 'rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-charcoal-muted'
          }
        >
          {status}
        </span>
      </div>

      <p className="mt-5 text-xs font-medium uppercase tracking-wider text-charcoal-subtle">
        {category}
      </p>
      <h3 className="mt-1 text-lg font-semibold tracking-tight text-charcoal">
        {title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-muted">
        {description}
      </p>

      <div className="mt-6 flex w-full items-center justify-between border-t border-border pt-4 text-xs">
        <span className="font-medium text-charcoal-subtle">{metricLabel}</span>
        <span className="inline-flex items-center gap-1 font-medium text-accent transition-transform group-hover:translate-x-0.5">
          Open module
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      </div>
    </button>
  )
}

export default ModuleCard

