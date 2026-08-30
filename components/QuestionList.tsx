'use client'

import { useState } from 'react'
import { Question, MappedAnswer } from '@/types'

interface Props {
  questions: Question[]
  answers: MappedAnswer[]
  selectedId: string | null
  onSelect: (id: string) => void
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

function scoreChipStyle(score: number, maxScore: number): string {
  if (maxScore === 0) return 'bg-gray-100 text-gray-500'
  const ratio = score / maxScore
  if (ratio >= 1)   return 'bg-emerald-100 text-emerald-700'
  if (ratio > 0)    return 'bg-amber-100 text-amber-700'
  return 'bg-red-100 text-red-600'
}

export default function QuestionList({ questions, answers, selectedId, onSelect }: Props) {
  const [expandAll, setExpandAll] = useState(false)
  const [localExpanded, setLocalExpanded] = useState<Set<string>>(new Set())

  const getAnswer = (qId: string) => answers.find(a => a.questionId === qId)
  const unmatchedAnswers = answers.filter(a => a.status === 'unmatched')

  const answeredCount = questions.filter(q => {
    const a = getAnswer(q.id)
    return a && a.status === 'answered'
  }).length
  const unansweredCount = questions.length - answeredCount

  const isExpanded = (qId: string) => expandAll || localExpanded.has(qId) || selectedId === qId

  const toggleExpand = (qId: string) => {
    const next = new Set(localExpanded)
    if (next.has(qId)) next.delete(qId)
    else next.add(qId)
    setLocalExpanded(next)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Panel header */}
      <div className="flex items-start justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <div>
          <h2 className="text-xs font-semibold text-gray-600">Extracted Questions</h2>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-emerald-600 font-medium">{answeredCount} answered</span>
            {unansweredCount > 0 && (
              <span className="text-[10px] text-red-500 font-medium">{unansweredCount} unanswered</span>
            )}
            {unmatchedAnswers.length > 0 && (
              <span className="text-[10px] text-amber-600 font-medium">{unmatchedAnswers.length} unmatched</span>
            )}
          </div>
        </div>
        <button
          onClick={() => { setExpandAll(e => !e); setLocalExpanded(new Set()) }}
          className="text-xs text-orange-500 font-medium hover:text-orange-600 whitespace-nowrap mt-0.5"
        >
          {expandAll ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Questions accordion */}
        {questions.map((q, idx) => {
          const answer = getAnswer(q.id)
          const status = answer?.status ?? 'unanswered'
          const isSelected = selectedId === q.id
          const isOpen = isExpanded(q.id)
          const hasScore = answer?.score !== undefined && answer?.maxScore !== undefined

          /* Score chip color based on actual performance, not just status */
          let chipCls = 'bg-red-50 text-red-500'
          let chipLabel = `0/${q.maxMarks ?? '?'}`
          if (hasScore) {
            chipLabel = `${answer!.score}/${answer!.maxScore}`
            chipCls = scoreChipStyle(answer!.score ?? 0, answer!.maxScore ?? 0)
          } else if (status === 'answered' && !hasScore) {
            chipCls = 'bg-gray-100 text-gray-500'
            chipLabel = '—'
          }

          /* Pages spanned by this answer */
          const pages = answer?.regions
            ? [...new Set(answer.regions.map(r => r.page))].sort()
            : []
          const pageLabel = pages.length > 1 ? `Pg ${pages.join(', ')}` : pages.length === 1 ? `Pg ${pages[0]}` : null

          return (
            <div
              key={q.id}
              className={`border-b border-gray-100 transition-colors ${isSelected ? 'bg-orange-50' : 'bg-white hover:bg-gray-50'}`}
            >
              <button
                className={`w-full text-left px-4 py-3 flex items-start gap-3 border-l-2 transition-colors
                  ${isSelected ? 'border-l-orange-500' : 'border-l-transparent'}
                `}
                onClick={() => {
                  onSelect(q.id)
                  toggleExpand(q.id)
                }}
              >
                {/* Number badge — orange when selected */}
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 mt-0.5 transition-colors
                  ${isSelected ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {idx + 1}
                </span>

                {/* Question text + metadata row */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm text-gray-800 leading-snug ${isOpen ? '' : 'line-clamp-2'}`}>
                    <span className="font-semibold text-gray-500 mr-1">Q{q.number}.</span>
                    {q.text}
                  </p>
                  {/* Page label inline under question text */}
                  {pageLabel && (
                    <p className="text-[10px] text-gray-400 mt-0.5">{pageLabel}</p>
                  )}
                </div>

                {/* Score chip + chevron */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${chipCls}`}>
                    {chipLabel}
                  </span>
                  <ChevronIcon open={isOpen} />
                </div>
              </button>

              {/* Expanded detail panel */}
              {isOpen && (
                <div className="px-4 pb-3 space-y-2">
                  {/* Student's extracted answer text */}
                  {answer?.text ? (
                    <div className="ml-9 bg-gray-50 rounded-lg border border-gray-100 p-3">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Student&apos;s Answer</p>
                      <p className="text-xs text-gray-700 leading-relaxed">{answer.text}</p>
                    </div>
                  ) : status === 'unanswered' ? (
                    <div className="ml-9 bg-red-50 rounded-lg border border-red-100 p-3">
                      <p className="text-xs text-red-500 font-medium">Not answered</p>
                    </div>
                  ) : null}

                  {/* AI feedback */}
                  {answer?.feedback && (
                    <div className="ml-9 bg-white rounded-lg border border-orange-100 p-3">
                      <p className="text-[10px] font-semibold text-orange-500 uppercase tracking-wide mb-1">AI Feedback</p>
                      <p className="text-xs text-gray-600 leading-relaxed">{answer.feedback}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {/* Unmatched answers section */}
        {unmatchedAnswers.length > 0 && (
          <div className="bg-amber-50 border-t border-amber-100">
            <div className="px-4 py-2">
              <p className="text-xs font-semibold text-amber-700">
                Unmatched Answers ({unmatchedAnswers.length})
              </p>
              <p className="text-[10px] text-amber-500 mt-0.5">Could not map to a question</p>
            </div>
            {unmatchedAnswers.map((a, i) => (
              <button
                key={`um-${i}`}
                onClick={() => onSelect(`unmatched-${i}`)}
                className={`w-full text-left px-4 py-2 border-b border-amber-100 text-xs transition-colors
                  ${selectedId === `unmatched-${i}` ? 'bg-amber-100' : 'hover:bg-amber-100'}
                `}
              >
                <span className="font-medium text-amber-700">Answer {i + 1}: </span>
                <span className="text-amber-600 line-clamp-1">{a.text || '(no text)'}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
