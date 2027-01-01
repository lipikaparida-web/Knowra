
/** Status of a sample document in the Knowledge Base preview. */
export type DocumentStatus = 'Indexed' | 'In Review'

/** Represents a study document displayed in Knowledge Base. */
export interface KnowledgeDocument {
  id: string
  title: string
  collection: string
  fileType: 'PDF' | 'Markdown' | 'Slides'
  pages: number
  updatedAt: string
  status: DocumentStatus
}

/** Represents a message inside the AI Tutor conversation. */
export interface TutorMessage {
  id: string
  role: 'student' | 'tutor'
  content: string
  timestamp: string
  sourceTitle?: string
}

/** Represents a reference source card. */
export interface TutorSource {
  id: string
  title: string
  collection: string
  excerpt: string
}

/** Represents one multiple-choice question. */
export interface QuizQuestion {
  id: string
  topic: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

/** Status of an AI quality audit. */
export type AuditStatus = 'Passed' | 'Needs Review'

/** Represents an actual or sample quality audit record. */
export interface AuditRecord {
  id: string
  prompt: string
  moduleName: 'AI Tutor' | 'Assessment Lab'
  qualityScore: number
  citationsCount: number
  status: AuditStatus
  note: string
  reviewedAt: string
  checks: {
    answerGenerated: boolean
    sourcesRetrieved: boolean
    citationsPresent: boolean
    sourceTraceable: boolean
  }
}
