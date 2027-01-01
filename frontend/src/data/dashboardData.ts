import {
  BookOpen,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { ModuleItem, NavItem, StatItem } from '../types/navigation'

/**
 * Sidebar navigation configuration.
 * Keeping static UI data in a dedicated file makes components shorter
 * and easier to maintain as the app grows.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Workspace summary, document metrics, and platform modules.',
    icon: LayoutDashboard,
  },
  {
    id: 'knowledge-base',
    label: 'Knowledge Base',
    description: 'Organize lecture notes, textbooks, and reference PDFs.',
    icon: BookOpen,
  },
  {
    id: 'ai-tutor',
    label: 'AI Tutor',
    description: 'Guided explanations grounded in your course materials.',
    icon: GraduationCap,
  },
  {
    id: 'assessment-lab',
    label: 'Assessment Lab',
    description: 'Create practice quizzes, flashcards, and review sets.',
    icon: ClipboardCheck,
  },
  {
    id: 'ai-quality-audit',
    label: 'AI Quality Audit',
    description: 'Inspect source citations, accuracy checks, and audit logs.',
    icon: ShieldCheck,
  },
]

/** Mock document statistics shown on the Overview dashboard (no backend yet). */
export const DOCUMENT_STATS: StatItem[] = [
  {
    id: 'indexed-documents',
    label: 'Indexed Documents',
    value: '128',
    helperText: '12 added this week',
    icon: FileText,
  },
  {
    id: 'knowledge-collections',
    label: 'Collections',
    value: '6',
    helperText: 'Organized by subject',
    icon: FolderKanban,
  },
  {
    id: 'verified-sources',
    label: 'Verified Sources',
    value: '94%',
    helperText: 'Passed citation review',
    icon: ShieldCheck,
  },
  {
    id: 'tutor-sessions',
    label: 'Study Guides',
    value: '24',
    helperText: 'Drafted across 4 courses',
    icon: Sparkles,
  },
]

/** Core KNOWRA modules rendered as clickable cards on the Dashboard. */
export const PLATFORM_MODULES: ModuleItem[] = [
  {
    id: 'knowledge-base',
    title: 'Knowledge Base',
    category: 'Library',
    description:
      'Upload and structure syllabi, research papers, and lecture notes into clean subject collections.',
    metricLabel: '128 sample documents',
    status: 'Preview',
    icon: BookOpen,
  },
  {
    id: 'ai-tutor',
    title: 'AI Tutor',
    category: 'Learning',
    description:
      'Ask conceptual questions and walk through step-by-step explanations anchored in your notes.',
    metricLabel: 'Source-grounded Q&A',
    status: 'Preview',
    icon: GraduationCap,
  },
  {
    id: 'assessment-lab',
    title: 'Assessment Lab',
    category: 'Practice',
    description:
      'Turn selected readings into diagnostic quizzes, spaced-repetition prompts, and exam prep sets.',
    metricLabel: 'Adaptive quiz builder',
    status: 'Preview',
    icon: ClipboardCheck,
  },
  {
    id: 'ai-quality-audit',
    title: 'AI Quality Audit',
    category: 'Trust & Safety',
    description:
      'Evaluate answer faithfulness, trace citation coverage, and review flagged educational responses.',
    metricLabel: 'Citation & clarity checks',
    status: 'Preview',
    icon: ShieldCheck,
  },
]

