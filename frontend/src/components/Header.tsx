import { Menu } from 'lucide-react'

/** Connection state reported by the backend `/health` check. */
export type BackendStatus = 'checking' | 'connected' | 'disconnected'

/** Props accepted by the Header component. */
export interface HeaderProps {
  title: string
  subtitle: string
  backendStatus: BackendStatus
  backendMessage: string
  /** Opens the slide-over Sidebar on mobile and tablet viewports. */
  onOpenMobileMenu: () => void
  /** Re-runs the `/health` check when the user clicks the status pill. */
  onRetryHealthCheck: () => void
}

const STATUS_STYLES: Record<BackendStatus, { dot: string; label: string }> = {
  checking: {
    dot: 'bg-charcoal-subtle animate-pulse',
    label: 'Checking',
  },
  connected: {
    dot: 'bg-emerald-600',
    label: 'Connected',
  },
  disconnected: {
    dot: 'bg-accent',
    label: 'Disconnected',
  },
}

/**
 * Top sticky header bar showing the current page title, short description,
 * live backend connection indicator, and mobile menu toggle below `lg`.
 */
function Header({
  title,
  subtitle,
  backendStatus,
  backendMessage,
  onOpenMobileMenu,
  onRetryHealthCheck,
}: HeaderProps) {
  const statusDisplay = STATUS_STYLES[backendStatus]

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {/* Only visible on smaller screens where the Sidebar is collapsed */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-charcoal transition-colors hover:bg-surface-muted lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" strokeWidth={1.8} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-charcoal sm:text-xl">
              {title}
            </h1>
            <p className="hidden truncate text-sm text-charcoal-muted sm:block">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Clickable health status pill wired to GET /health */}
        <button
          type="button"
          onClick={onRetryHealthCheck}
          disabled={backendStatus === 'checking'}
          title={backendMessage}
          aria-live="polite"
          className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-charcoal-muted transition-colors hover:border-border-strong hover:text-charcoal disabled:cursor-wait sm:inline-flex"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${statusDisplay.dot}`}
            aria-hidden="true"
          />
          {statusDisplay.label}
        </button>
      </div>
    </header>
  )
}

export default Header

