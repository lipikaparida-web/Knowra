import { ArrowRight } from 'lucide-react'
import ModuleCard from '../components/ModuleCard'
import StatCard from '../components/StatCard'
import { DOCUMENT_STATS, PLATFORM_MODULES } from '../data/dashboardData'
import type { PageId } from '../types/navigation'

/** Props accepted by the Dashboard page component. */
export interface DashboardProps {
  onSelectPage: (page: PageId) => void
}

/**
 * Primary Overview page rendered inside the main layout area.
 * Combines the welcome banner, document statistics row, and module cards grid.
 */
function Dashboard({ onSelectPage }: DashboardProps) {
  return (
    <div className="space-y-10">
      {/* Introductory welcome section */}
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            Academic Workspace
          </p>

          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
            Welcome to KNOWRA
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-muted sm:text-base">
            A calm, structured environment for turning your course documents
            into trustworthy learning experiences—from organizing notes to
            auditing AI quality.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectPage('knowledge-base')}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              Explore Knowledge Base
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => onSelectPage('ai-quality-audit')}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              Review Audit Goals
            </button>
          </div>
        </div>
      </section>

      {/* Document statistics grid */}
      <section aria-labelledby="stats-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="stats-heading"
            className="text-base font-semibold tracking-tight text-charcoal"
          >
            Document Overview
          </h2>
          <p className="text-xs text-charcoal-subtle">Sample local figures</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DOCUMENT_STATS.map((stat) => (
            <StatCard
              key={stat.id}
              label={stat.label}
              value={stat.value}
              helperText={stat.helperText}
              icon={stat.icon}
            />
          ))}
        </div>
      </section>

      {/* Core module cards grid */}
      <section aria-labelledby="modules-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="modules-heading"
            className="text-base font-semibold tracking-tight text-charcoal"
          >
            Platform Modules
          </h2>
          <p className="text-xs text-charcoal-subtle">
            Select a module to explore its UI preview
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {PLATFORM_MODULES.map((module) => (
            <ModuleCard
              key={module.id}
              title={module.title}
              category={module.category}
              description={module.description}
              metricLabel={module.metricLabel}
              status={module.status}
              icon={module.icon}
              onSelect={() => onSelectPage(module.id)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default Dashboard

