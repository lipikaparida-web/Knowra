
import { useEffect, useState } from 'react'
import type { AuditRecord, AuditStatus } from '../types/modules'

type AuditFilter = 'All' | AuditStatus

const FILTERS: AuditFilter[] = ['All', 'Passed', 'Needs Review']
const STORAGE_KEY = 'knowra_audit_records'

function AiQualityAudit() {
  const [filter, setFilter] = useState<AuditFilter>('All')
  const [records, setRecords] = useState<AuditRecord[]>([])

  useEffect(() => {
    const loadRecords = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        setRecords(saved ? JSON.parse(saved) as AuditRecord[] : [])
      } catch {
        setRecords([])
      }
    }

    loadRecords()

    window.addEventListener('knowra-audit-updated', loadRecords)
    window.addEventListener('storage', loadRecords)

    return () => {
      window.removeEventListener('knowra-audit-updated', loadRecords)
      window.removeEventListener('storage', loadRecords)
    }
  }, [])

  const visibleRecords = records.filter(
    (record) => filter === 'All' || record.status === filter,
  )

  const passedCount = records.filter(
    (record) => record.status === 'Passed',
  ).length

  const reviewCount = records.length - passedCount

  const averageScore = records.length
    ? Math.round(
      records.reduce((total, record) => total + record.qualityScore, 0) /
      records.length,
    )
    : 0

  const citationCount = records.filter(
    (record) => record.checks.citationsPresent,
  ).length

  const stats = [
    {
      label: 'Total Audits',
      value: records.length,
      helper: 'AI Tutor responses evaluated',
    },
    {
      label: 'Average Check Score',
      value: `${averageScore}%`,
      helper: 'Based on four structural checks',
    },
    {
      label: 'Citations Present',
      value: `${citationCount}/${records.length}`,
      helper: 'Audits with citations detected',
    },
    {
      label: 'Needs Review',
      value: reviewCount,
      helper: 'Responses with failed checks',
    },
  ]

  return (
    <div className="space-y-8">
      <section aria-labelledby="audit-stats-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="audit-stats-heading"
            className="text-base font-semibold tracking-tight text-charcoal"
          >
            Audit Summary
          </h2>
          <p className="text-xs text-charcoal-subtle">
            Live records from this browser
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <p className="text-xs font-medium text-charcoal-muted">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-charcoal">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-charcoal-subtle">
                {stat.helper}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-charcoal">
              Recent Evaluation Logs
            </h2>
            <p className="mt-0.5 text-xs text-charcoal-subtle">
              Automated structural checks for AI-generated responses.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const isSelected = filter === item

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={[
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                    isSelected
                      ? 'border border-accent-border bg-accent-soft text-accent'
                      : 'border border-border bg-canvas text-charcoal-muted hover:bg-surface-muted hover:text-charcoal',
                  ].join(' ')}
                >
                  {item}
                </button>
              )
            })}
          </div>
        </div>

        {visibleRecords.length === 0 ? (
          <div className="py-12 text-center">
            <h3 className="text-sm font-semibold text-charcoal">
              {records.length === 0
                ? 'No audit records yet'
                : 'No records in this category'}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-charcoal-muted">
              {records.length === 0
                ? 'Ask a question in AI Tutor to generate your first quality audit.'
                : 'Try selecting another filter to view available records.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {visibleRecords.map((record) => (
              <article key={record.id} className="py-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-subtle">
                      <span className="font-medium text-charcoal-muted">
                        {record.moduleName}
                      </span>
                      <span>·</span>
                      <span>{record.reviewedAt}</span>
                      <span>·</span>
                      <span>
                        {record.citationsCount}{' '}
                        {record.citationsCount === 1 ? 'citation' : 'citations'}
                      </span>
                    </div>

                    <h3 className="mt-1 text-sm font-semibold text-charcoal">
                      {record.prompt}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
                      {record.note}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {Object.entries(record.checks).map(([name, passed]) => (
                        <span
                          key={name}
                          className="rounded-lg border border-border px-2 py-1 text-xs text-charcoal-muted"
                        >
                          {passed ? '✓' : '✕'}{' '}
                          {name.replace(/([A-Z])/g, ' $1')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end">
                    <span className="text-sm font-semibold text-charcoal">
                      {record.qualityScore}%
                    </span>
                    <span
                      className={
                        record.status === 'Passed'
                          ? 'rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent'
                          : 'rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-charcoal-muted'
                      }
                    >
                      {record.status}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="text-xs leading-relaxed text-charcoal-subtle">
        Note: These scores represent automated structural checks, not a
        verification of factual accuracy or true answer grounding.
        Records are stored locally in this browser.
      </p>
    </div>
  )
}

export default AiQualityAudit
