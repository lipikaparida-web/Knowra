import { useEffect, useState } from 'react'
import Header from './components/Header'
import type { BackendStatus } from './components/Header'
import Sidebar from './components/Sidebar'
import { NAV_ITEMS } from './data/dashboardData'
import AiQualityAudit from './pages/AiQualityAudit'
import AiTutor from './pages/AiTutor'
import AssessmentLab from './pages/AssessmentLab'
import Dashboard from './pages/Dashboard'
import KnowledgeBase from './pages/KnowledgeBase'
import { checkBackendHealth } from './services/api'
import type { PageId } from './types/navigation'

/**
 * Root application component that holds shared UI state:
 * - `activePage`: which sidebar section is currently selected.
 * - `isMobileMenuOpen`: whether the responsive sidebar drawer is open.
 * - `backendStatus` / `backendMessage`: live result from GET /health.
 */
function App() {
  const [activePage, setActivePage] = useState<PageId>('overview')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking')
  const [backendMessage, setBackendMessage] = useState(
    'Checking connection to the KNOWRA backend...',
  )

  // Check backend health once when the app first loads.
  useEffect(() => {
    let isCancelled = false

    async function verifyBackend() {
      try {
        const data = await checkBackendHealth()
        if (isCancelled) return
        setBackendStatus('connected')
        setBackendMessage(`${data.application}: ${data.message}`)
      } catch {
        if (isCancelled) return
        setBackendStatus('disconnected')
        setBackendMessage(
          'Backend unreachable at http://127.0.0.1:8000. Click to retry.',
        )
      }
    }

    void verifyBackend()

    return () => {
      isCancelled = true
    }
  }, [])

  // Allow the user to manually re-check the backend from the Header badge.
  async function handleRetryHealthCheck() {
    setBackendStatus('checking')
    setBackendMessage('Checking connection to the KNOWRA backend...')

    try {
      const data = await checkBackendHealth()
      setBackendStatus('connected')
      setBackendMessage(`${data.application}: ${data.message}`)
    } catch {
      setBackendStatus('disconnected')
      setBackendMessage(
        'Backend unreachable at http://127.0.0.1:8000. Click to retry.',
      )
    }
  }

  // Look up metadata for the active page so the Header always stays in sync.
  const currentNavItem =
    NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0]

  // Render the dedicated page component matching the active sidebar item.
  function renderActivePage() {
    switch (activePage) {
      case 'knowledge-base':
        return <KnowledgeBase />
      case 'ai-tutor':
        return <AiTutor />
      case 'assessment-lab':
        return <AssessmentLab />
      case 'ai-quality-audit':
        return <AiQualityAudit />
      case 'overview':
      default:
        return <Dashboard onSelectPage={setActivePage} />
    }
  }

  return (
    <div className="flex min-h-screen bg-canvas text-charcoal">
      <Sidebar
        items={NAV_ITEMS}
        activePage={activePage}
        onSelectPage={setActivePage}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Right column: sticky Header above the main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={currentNavItem.label}
          subtitle={currentNavItem.description}
          backendStatus={backendStatus}
          backendMessage={backendMessage}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onRetryHealthCheck={handleRetryHealthCheck}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
          {renderActivePage()}
        </main>
      </div>
    </div>
  )
}

export default App