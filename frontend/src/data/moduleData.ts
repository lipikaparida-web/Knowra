
import type {
  KnowledgeDocument,
  QuizQuestion,
  TutorMessage,
  TutorSource,
} from '../types/modules'

/** Sample documents for the Knowledge Base page (static local data). */
export const SAMPLE_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: 'doc-1',
    title: 'Introduction to Neural Networks',
    collection: 'Computer Science',
    fileType: 'PDF',
    pages: 42,
    updatedAt: '2 days ago',
    status: 'Indexed',
  },
  {
    id: 'doc-2',
    title: 'Cell Respiration & ATP Synthesis',
    collection: 'Biology',
    fileType: 'Slides',
    pages: 28,
    updatedAt: '4 days ago',
    status: 'Indexed',
  },
  {
    id: 'doc-3',
    title: 'Supply, Demand, and Market Equilibrium',
    collection: 'Economics',
    fileType: 'PDF',
    pages: 31,
    updatedAt: '5 days ago',
    status: 'Indexed',
  },
  {
    id: 'doc-4',
    title: 'Industrial Revolution Primary Sources',
    collection: 'History',
    fileType: 'Markdown',
    pages: 19,
    updatedAt: '1 week ago',
    status: 'In Review',
  },
  {
    id: 'doc-5',
    title: 'Graph Algorithms Study Guide',
    collection: 'Computer Science',
    fileType: 'Markdown',
    pages: 16,
    updatedAt: '1 week ago',
    status: 'Indexed',
  },
  {
    id: 'doc-6',
    title: 'Monetary Policy Seminar Notes',
    collection: 'Economics',
    fileType: 'Slides',
    pages: 22,
    updatedAt: '2 weeks ago',
    status: 'In Review',
  },
]

/** Initial sample conversation displayed in the AI Tutor UI preview. */
export const INITIAL_TUTOR_MESSAGES: TutorMessage[] = [
  {
    id: 'msg-1',
    role: 'student',
    content:
      'Can you explain the difference between precision and recall in simple terms?',
    timestamp: '10:12 AM',
  },
  {
    id: 'msg-2',
    role: 'tutor',
    content:
      'Think of precision as how reliable your positive predictions are: out of everything the model flagged as positive, how many actually were? Recall measures coverage: out of all true positives that exist, how many did the model manage to find?',
    timestamp: '10:12 AM',
    sourceTitle: 'Introduction to Neural Networks · p. 27',
  },
  {
    id: 'msg-3',
    role: 'student',
    content: 'When should I prioritize recall over precision?',
    timestamp: '10:14 AM',
  },
  {
    id: 'msg-4',
    role: 'tutor',
    content:
      'Prioritize recall when missing a real positive case is costly—for example, screening tests or safety alerts. In those cases, catching nearly every true case matters more than having a few extra false alarms to review.',
    timestamp: '10:14 AM',
    sourceTitle: 'Introduction to Neural Networks · p. 29',
  },
]

/** Sample referenced excerpts shown in the AI Tutor right-hand panel. */
export const TUTOR_SOURCES: TutorSource[] = [
  {
    id: 'src-1',
    title: 'Introduction to Neural Networks',
    collection: 'Computer Science',
    excerpt:
      'Section 4.2 (p. 27): Precision equals TP / (TP + FP), evaluating prediction exactness when false positives carry high cost.',
  },
  {
    id: 'src-2',
    title: 'Graph Algorithms Study Guide',
    collection: 'Computer Science',
    excerpt:
      'Appendix B (p. 14): Trade-offs between sensitivity and specificity across classification thresholds.',
  },
]

/** Sample quiz questions for the interactive local Assessment Lab preview. */
export const SAMPLE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    topic: 'Computer Science',
    question:
      'Which metric asks: "Of all items the model labeled positive, how many were truly positive?"',
    options: ['Recall', 'Precision', 'Latency', 'Entropy'],
    correctIndex: 1,
    explanation:
      'Precision focuses on the accuracy of positive predictions: true positives divided by all predicted positives.',
  },
  {
    id: 'q-2',
    topic: 'Biology',
    question:
      'Where does the majority of ATP production occur during aerobic cellular respiration?',
    options: ['Ribosome', 'Golgi apparatus', 'Mitochondria', 'Cell wall'],
    correctIndex: 2,
    explanation:
      'The electron transport chain inside the inner mitochondrial membrane generates most of the cell’s ATP.',
  },
  {
    id: 'q-3',
    topic: 'Economics',
    question:
      'If demand increases while supply stays constant, what happens to the equilibrium price?',
    options: [
      'It decreases',
      'It increases',
      'It stays unchanged',
      'It drops to zero',
    ],
    correctIndex: 1,
    explanation:
      'Higher demand at the original price creates a shortage, putting upward pressure on the equilibrium price.',
  },
]
