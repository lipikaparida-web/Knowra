
import { useState } from 'react'
import type { FormEvent } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BookOpen, Send } from 'lucide-react'
import { askKnowra } from '../services/api'
import type { SourceReference } from '../services/api'
import type { AuditRecord, TutorMessage } from '../types/modules'

const AUDIT_STORAGE_KEY = 'knowra_audit_records'

/**
 * Runs four structural checks on an AI Tutor response.
 * These checks do not establish factual correctness.
 */
function createAuditRecord(
  question: string,
  answer: string,
  sources: SourceReference[],
): AuditRecord {
  const checks = {
    answerGenerated: answer.trim().length > 0,

    sourcesRetrieved: sources.length > 0,

    citationsPresent:
      sources.length > 0 &&
      sources.some((source) => answer.includes(source.filename)) &&
      /\b(?:p\.|page)\s*\d+/i.test(answer),

    sourceTraceable:
      sources.length > 0 &&
      sources.every(
        (source) =>
          source.filename.trim().length > 0 &&
          Number.isInteger(source.page_number) &&
          source.page_number > 0,
      ),
  }

  const passedChecks = Object.values(checks).filter(Boolean).length
  const qualityScore = passedChecks * 25

  const failedChecks = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => name.replace(/([A-Z])/g, ' $1').toLowerCase())

  const note =
    failedChecks.length === 0
      ? 'All four automated structural checks passed. Factual accuracy has not been independently verified.'
      : `Checks requiring attention: ${failedChecks.join(', ')}. Factual accuracy has not been independently verified.`

  return {
    id: `audit-${Date.now()}`,
    prompt: question,
    moduleName: 'AI Tutor',
    qualityScore,
    citationsCount: sources.length,
    status: passedChecks === 4 ? 'Passed' : 'Needs Review',
    note,
    reviewedAt: new Date().toLocaleString(),
    checks,
  }
}

/** Saves a new audit record in browser storage. */
function saveAuditRecord(record: AuditRecord) {
  try {
    const saved = localStorage.getItem(AUDIT_STORAGE_KEY)
    const previousRecords: AuditRecord[] = saved ? JSON.parse(saved) : []

    const updatedRecords = [record, ...previousRecords].slice(0, 100)

    localStorage.setItem(
      AUDIT_STORAGE_KEY,
      JSON.stringify(updatedRecords),
    )

    window.dispatchEvent(new Event('knowra-audit-updated'))
  } catch (error) {
    console.error('Could not save KNOWRA audit record:', error)
  }
}

function AiTutor() {
  const [messages, setMessages] = useState<TutorMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sources, setSources] = useState<SourceReference[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  function getTimestamp() {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const question = draft.trim()
    if (!question || isLoading) return

    const studentMessage: TutorMessage = {
      id: `student-${Date.now()}`,
      role: 'student',
      content: question,
      timestamp: getTimestamp(),
    }

    setMessages((previous) => [...previous, studentMessage])
    setDraft('')
    setSources([])
    setError('')
    setIsLoading(true)

    try {
      const response = await askKnowra({
        question,
        n_results: 5,
      })

      const tutorMessage: TutorMessage = {
        id: `tutor-${Date.now()}`,
        role: 'tutor',
        content: response.answer,
        timestamp: getTimestamp(),
        sourceTitle: `${response.sources.length} source references`,
      }

      setMessages((previous) => [...previous, tutorMessage])
      setSources(response.sources)

      // Automatically evaluate and save this AI response.
      const auditRecord = createAuditRecord(
        question,
        response.answer,
        response.sources,
      )

      saveAuditRecord(auditRecord)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <section className="flex flex-col rounded-2xl border border-border bg-surface xl:col-span-2">
        <div className="border-b border-border px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight text-charcoal">
              Guided Study Session
            </h2>
            <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-charcoal-muted">
              AI Tutor
            </span>
          </div>

          <p className="mt-1 text-xs text-charcoal-subtle">
            Ask questions about your uploaded study materials.
          </p>
        </div>

        <div className="min-h-80 flex-1 space-y-4 p-6">
          {messages.length === 0 && (
            <div className="py-12 text-center">
              <BookOpen className="mx-auto mb-3 h-8 w-8 text-charcoal-subtle" />
              <p className="text-sm font-medium text-charcoal">
                Welcome to KNOWRA!
              </p>
              <p className="mt-1 text-xs text-charcoal-subtle">
                Ask a question to begin your study session.
              </p>
            </div>
          )}

          {messages.map((message) => {
            const isStudent = message.role === 'student'

            return (
              <div
                key={message.id}
                className={isStudent ? 'flex justify-end' : 'flex justify-start'}
              >
                <div
                  className={[
                    'max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed',
                    isStudent
                      ? 'bg-charcoal text-canvas'
                      : 'border border-border bg-canvas text-charcoal',
                  ].join(' ')}
                >
                  {isStudent ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <div className="prose prose-sm max-w-none prose-headings:font-semibold prose-headings:text-charcoal prose-p:text-charcoal prose-li:text-charcoal prose-strong:text-charcoal prose-a:text-accent">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content.replace(/\\([#*])/g, '$1')}
                      </ReactMarkdown>
                    </div>
                  )}

                  <div
                    className={[
                      'mt-2 flex flex-wrap items-center gap-2 text-[11px]',
                      isStudent
                        ? 'text-canvas/70'
                        : 'text-charcoal-subtle',
                    ].join(' ')}
                  >
                    <span>{message.timestamp}</span>
                    {message.sourceTitle && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-accent">
                          {message.sourceTitle}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-border bg-canvas px-4 py-3 text-sm text-charcoal-muted">
                KNOWRA is thinking...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-border p-4"
        >
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask KNOWRA a question..."
            aria-label="Ask KNOWRA a question"
            disabled={isLoading}
            className="flex-1 rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-subtle focus:border-accent-border focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={!draft.trim() || isLoading}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" strokeWidth={1.8} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>

      <aside className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-accent" strokeWidth={1.8} />
          <h2 className="text-sm font-semibold text-charcoal">
            Referenced Sources
          </h2>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-charcoal-subtle">
          Textbook passages retrieved for your latest question.
        </p>

        <div className="mt-5 space-y-3">
          {sources.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-4 text-xs text-charcoal-subtle">
              Sources will appear here after KNOWRA answers your question.
            </p>
          )}

          {sources.map((source, index) => (
            <article
              key={`${source.filename}-${source.page_number}-${index}`}
              className="rounded-xl border border-border bg-canvas p-4"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-charcoal-subtle">
                Textbook reference
              </p>

              <p className="mt-2 break-all text-xs font-medium text-charcoal">
                {source.filename}
              </p>

              <p className="mt-2 text-xs text-charcoal-muted">
                Page {source.page_number}
              </p>

              <p className="mt-2 text-xs text-charcoal-subtle">
                Similarity score: {source.similarity_score.toFixed(4)}
              </p>
            </article>
          ))}
        </div>
      </aside>
    </div>
  )
}

export default AiTutor
