import { BookMarked, X } from 'lucide-react'
import type { NavItem, PageId } from '../types/navigation'

/** Props accepted by the Sidebar component. */
export interface SidebarProps {
  items: NavItem[]
  activePage: PageId
  onSelectPage: (page: PageId) => void
  isMobileOpen: boolean
  onCloseMobile: () => void
}

/**
 * Reusable left navigation sidebar.
 * - On desktop (`lg` and wider): always visible in a fixed left column.
 * - On smaller screens: slides in as a drawer when `isMobileOpen` is true.
 */
function Sidebar({
  items,
  activePage,
  onSelectPage,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  function handleItemClick(pageId: PageId) {
    onSelectPage(pageId)
    onCloseMobile()
  }

  return (
    <>
      {/* Dimmed backdrop shown behind the mobile drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-charcoal/25 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-border bg-surface transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        aria-label="Primary navigation"
      >
        {/* Brand header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal text-canvas"
              aria-hidden="true"
            >
              <BookMarked className="h-4 w-4 text-accent" strokeWidth={2} />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[0.12em] text-charcoal">
                KNOWRA
              </p>
              <p className="text-[11px] text-charcoal-subtle">
                Learning Studio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-muted transition-colors hover:bg-surface-muted hover:text-charcoal lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-charcoal-subtle">
            Workspace
          </p>
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon
              const isActive = item.id === activePage

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={[
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-charcoal-muted hover:bg-surface-muted hover:text-charcoal',
                    ].join(' ')}
                  >
                    <Icon
                      className={
                        isActive ? 'h-4.5 w-4.5 text-accent' : 'h-4.5 w-4.5'
                      }
                      strokeWidth={isActive ? 2 : 1.75}
                    />
                    <span>{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Simple footer note at the bottom of the sidebar */}
        <div className="border-t border-border p-4">
          <div className="rounded-lg bg-surface-muted px-3.5 py-3">
            <p className="text-xs font-medium text-charcoal">
              Static Preview Mode
            </p>
            <p className="mt-1 text-xs leading-relaxed text-charcoal-subtle">
              Sample metrics are displayed locally. AI and backend features come
              later.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar

