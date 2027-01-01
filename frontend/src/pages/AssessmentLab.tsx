import { useState } from 'react'
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { SAMPLE_QUIZ_QUESTIONS } from '../data/moduleData'

/**
 * Assessment Lab UI preview page.
 * Lets the user try a short static multiple-choice quiz powered purely by local state.
 */
function AssessmentLab() {
  // Maps question ID -> selected option index
  const [answers, setAnswers] = useState<Record<string, number>>({})

  function handleSelectOption(questionId: string, optionIndex: number) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: optionIndex,
    }))
  }

  function handleResetQuiz() {
    setAnswers({})
  }

  const answeredCount = Object.keys(answers).length
  const correctCount = SAMPLE_QUIZ_QUESTIONS.filter(
    (question) => answers[question.id] === question.correctIndex,
  ).length

  return (
    <div className="space-y-6">
      {/* Header summary card */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            Practice Preview
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-charcoal">
            Sample Diagnostic Check
          </h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Select an option on each question to preview instant grading and
            explanations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-border bg-canvas px-4 py-2 text-center">
            <p className="text-[11px] uppercase tracking-wider text-charcoal-subtle">
              Score
            </p>
            <p className="text-lg font-semibold text-charcoal">
              {correctCount}/{SAMPLE_QUIZ_QUESTIONS.length}
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetQuiz}
            disabled={answeredCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.8} />
            Reset
          </button>
        </div>
      </section>

      {/* Question list */}
      <div className="space-y-4">
        {SAMPLE_QUIZ_QUESTIONS.map((item, questionIndex) => {
          const selectedOption = answers[item.id]
          const hasAnswered = selectedOption !== undefined
          const isCorrect = selectedOption === item.correctIndex

          return (
            <article
              key={item.id}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-charcoal-subtle">
                Question {questionIndex + 1} · {item.topic}
              </p>
              <h3 className="mt-2 text-base font-semibold text-charcoal">
                {item.question}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {item.options.map((option, optionIndex) => {
                  const isChosen = selectedOption === optionIndex
                  const isRightAnswer = optionIndex === item.correctIndex

                  let buttonStyle =
                    'border-border bg-canvas text-charcoal hover:border-border-strong hover:bg-surface-muted'

                  if (hasAnswered && isRightAnswer) {
                    buttonStyle =
                      'border-accent-border bg-accent-soft text-charcoal'
                  } else if (hasAnswered && isChosen && !isRightAnswer) {
                    buttonStyle =
                      'border-border-strong bg-surface-muted text-charcoal-muted line-through'
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelectOption(item.id, optionIndex)}
                      className={[
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors',
                        buttonStyle,
                      ].join(' ')}
                    >
                      <span>{option}</span>
                      {hasAnswered && isRightAnswer && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-accent"
                          strokeWidth={2}
                        />
                      )}
                      {hasAnswered && isChosen && !isRightAnswer && (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-charcoal-subtle"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {hasAnswered && (
                <div className="mt-4 rounded-xl border border-border bg-canvas px-4 py-3 text-xs leading-relaxed text-charcoal-muted">
                  <span className="font-semibold text-charcoal">
                    {isCorrect ? 'Correct: ' : 'Review: '}
                  </span>
                  {item.explanation}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default AssessmentLab

