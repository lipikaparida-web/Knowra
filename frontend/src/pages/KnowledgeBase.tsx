
import { useEffect, useState } from 'react'
import { FileText, Search, Upload } from 'lucide-react'
import { SAMPLE_DOCUMENTS } from '../data/moduleData'
import { uploadDocument } from '../services/api'
import type { DocumentIngestResponse } from '../services/api'
import type { KnowledgeDocument } from '../types/modules'

const STORAGE_KEY = 'knowra_uploaded_documents'

const COLLECTIONS = [
  'All',
  'Computer Science',
  'Biology',
  'Economics',
  'History',
  'Uncategorized',
]

function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCollection, setSelectedCollection] = useState('All')

  const [uploadedDocuments, setUploadedDocuments] = useState<
    KnowledgeDocument[]
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) as KnowledgeDocument[] : []
    } catch {
      return []
    }
  })

  const [isUploading, setIsUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')

  // Persist uploaded document metadata when it changes.
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(uploadedDocuments),
    )
  }, [uploadedDocuments])

  async function handleFileUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    setUploadMessage('')
    setUploadError('')

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please select a PDF file.')
      event.target.value = ''
      return
    }

    if (file.size === 0) {
      setUploadError('The selected file is empty.')
      event.target.value = ''
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setUploadError('File size must not exceed 20 MB.')
      event.target.value = ''
      return
    }

    setIsUploading(true)

    try {
      const result: DocumentIngestResponse = await uploadDocument(file)

      const documentName =
        result.already_exists && result.original_filename
          ? result.original_filename
          : result.filename

      const newDocument: KnowledgeDocument = {
        id: result.document_hash,
        title: documentName,
        collection: 'Uncategorized',
        fileType: 'PDF',
        pages: result.page_count,
        updatedAt: 'Just now',
        status: 'Indexed',
      }

      setUploadedDocuments((previous) => {
        const alreadyDisplayed = previous.some(
          (document) => document.id === newDocument.id,
        )

        if (alreadyDisplayed) {
          return previous.map((document) =>
            document.id === newDocument.id
              ? { ...document, updatedAt: 'Just now' }
              : document,
          )
        }

        return [newDocument, ...previous]
      })

      setUploadMessage(
        result.already_exists
          ? `"${documentName}" was already indexed.`
          : `"${documentName}" was successfully indexed into KNOWRA.`,
      )
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Unable to upload the document. Please try again.',
      )
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  const allDocuments = [...uploadedDocuments, ...SAMPLE_DOCUMENTS]

  const filteredDocuments = allDocuments.filter((doc) => {
    const matchesCollection =
      selectedCollection === 'All' ||
      doc.collection === selectedCollection

    const matchesSearch = doc.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase())

    return matchesCollection && matchesSearch
  })

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Knowledge Library
          </p>

          <h2 className="mt-1 text-xl font-semibold tracking-tight text-charcoal">
            Course Documents &amp; Collections
          </h2>

          <p className="mt-1 text-sm text-charcoal-muted">
            Upload PDF documents and index them for KNOWRA's AI Tutor.
          </p>
        </div>

        <label
          className={[
            'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors',
            isUploading
              ? 'cursor-not-allowed bg-charcoal-muted opacity-60'
              : 'bg-accent hover:bg-accent-hover',
          ].join(' ')}
        >
          <Upload className="h-4 w-4" strokeWidth={1.8} />
          {isUploading ? 'Indexing PDF...' : 'Upload PDF'}

          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            disabled={isUploading}
            onChange={handleFileUpload}
          />
        </label>
      </section>

      {uploadMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {uploadMessage}
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {uploadError}
        </div>
      )}

      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-charcoal-subtle"
              strokeWidth={1.8}
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search documents..."
              aria-label="Search documents"
              className="w-full rounded-lg border border-border bg-canvas py-2 pr-3 pl-9 text-sm text-charcoal placeholder:text-charcoal-subtle focus:border-accent-border focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {COLLECTIONS.map((collection) => {
              const isSelected = collection === selectedCollection

              return (
                <button
                  key={collection}
                  type="button"
                  onClick={() => setSelectedCollection(collection)}
                  className={[
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                    isSelected
                      ? 'border border-accent-border bg-accent-soft text-accent'
                      : 'border border-border bg-canvas text-charcoal-muted hover:bg-surface-muted hover:text-charcoal',
                  ].join(' ')}
                >
                  {collection}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-6 divide-y divide-border border-t border-border">
          {filteredDocuments.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-charcoal">
                No matching documents
              </p>
              <p className="mt-1 text-xs text-charcoal-subtle">
                Try clearing your search or changing the collection filter.
              </p>
            </div>
          ) : (
            filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-charcoal-muted">
                    <FileText className="h-4 w-4" strokeWidth={1.75} />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-charcoal">
                      {doc.title}
                    </p>

                    <p className="mt-0.5 text-xs text-charcoal-subtle">
                      {doc.collection} · {doc.fileType} · {doc.pages} pages ·
                      Updated {doc.updatedAt}
                    </p>
                  </div>
                </div>

                <span
                  className={
                    doc.status === 'Indexed'
                      ? 'w-fit shrink-0 rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent'
                      : 'w-fit shrink-0 rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-charcoal-muted'
                  }
                >
                  {doc.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default KnowledgeBase
