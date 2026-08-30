'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Sidebar from '@/components/Sidebar'
import MobileNav from '@/components/MobileNav'
import NavActions from '@/components/NavActions'
import QuestionList from '@/components/QuestionList'
import { ProcessingResult, AnswerRegion } from '@/types'
import { getResult } from '@/lib/store'

const PdfViewer = dynamic(() => import('@/components/PdfViewer'), { ssr: false })

/* Desktop-only top bar */
function DesktopTopBar({ onBack }: { onBack: () => void }) {
  return (
    <div className="hidden md:flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white flex-shrink-0">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        <div className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Exams
        </div>
      </button>
      <NavActions />
    </div>
  )
}

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [result, setResult] = useState<ProcessingResult | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [mobileTab, setMobileTab] = useState<'questions' | 'sheet'>('questions')

  useEffect(() => {
    const stored = getResult(id)
    if (stored) {
      setResult(stored)
      const firstAnswered = stored.answers.find(a => a.status === 'answered')
      if (firstAnswered?.questionId) setSelectedId(firstAnswered.questionId)
    } else {
      setNotFound(true)
    }
  }, [id])

  /* ── Not found ── */
  if (notFound) {
    return (
      <div className="flex h-screen">
        <div className="hidden md:flex flex-col h-full">
          <Sidebar collapsed />
        </div>
        <div className="flex-1 flex flex-col">
          <div className="md:hidden">
            <MobileNav onBack={() => router.push('/')} />
          </div>
          <div className="flex-1 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <p className="text-gray-500 mb-4">Results not found or session expired.</p>
              <button onClick={() => router.push('/')} className="text-sm text-orange-500 hover:underline">
                Start a new assessment
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── Loading ── */
  if (!result) {
    return (
      <div className="flex h-screen">
        <div className="hidden md:flex flex-col h-full">
          <Sidebar collapsed />
        </div>
        <div className="flex-1 flex flex-col">
          <div className="md:hidden">
            <MobileNav onBack={() => router.push('/')} />
          </div>
          <div className="flex-1 flex items-center justify-center bg-gray-100">
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-7 h-7 rounded-full border-2 border-orange-200 border-t-orange-500"
                style={{ animation: 'spin 0.8s linear infinite' }}
              />
              <p className="text-sm text-gray-400">Loading results...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* Build highlight regions for selected question */
  let highlightRegions: AnswerRegion[] = []
  if (selectedId) {
    if (selectedId.startsWith('unmatched-')) {
      const idx = parseInt(selectedId.replace('unmatched-', ''))
      highlightRegions = result.answers.filter(a => a.status === 'unmatched')[idx]?.regions ?? []
    } else {
      highlightRegions = result.answers.find(a => a.questionId === selectedId)?.regions ?? []
    }
  }

  /* Build all Q labels (answered questions that have regions) */
  const allAnswerLabels = result.answers
    .filter(a => a.status === 'answered' && a.regions.length > 0 && a.questionId)
    .map(a => ({
      questionNumber: result.questions.find(q => q.id === a.questionId)?.number ?? '',
      regions: a.regions,
    }))

  const selectedQuestion = result.questions.find(q => q.id === selectedId)
  const selectedAnswer = result.answers.find(a => a.questionId === selectedId)
  const { totalScore = 0, totalMaxScore = 0 } = result
  const percent = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar — desktop only */}
      <div className="hidden md:flex flex-col h-full">
        <Sidebar collapsed />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Mobile nav */}
        <div className="md:hidden">
          <MobileNav onBack={() => router.push('/')} />
        </div>

        {/* Desktop top bar */}
        <DesktopTopBar onBack={() => router.push('/')} />

        {/* Score banner */}
        {totalMaxScore > 0 && (
          <div className="flex items-center gap-3 px-4 sm:px-6 py-2 bg-white border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="text-sm font-bold text-gray-800">{totalScore}/{totalMaxScore}</span>
              <span className="text-xs text-gray-400">({percent}%)</span>
            </div>
            <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-[160px]">
              <div
                className={`h-1.5 rounded-full ${percent >= 70 ? 'bg-emerald-500' : percent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="hidden sm:flex gap-3 text-xs">
              <span className="text-emerald-600 font-medium">
                {result.answers.filter(a => a.status === 'answered').length} answered
              </span>
              <span className="text-red-500 font-medium">
                {result.answers.filter(a => a.status === 'unanswered').length} skipped
              </span>
              {result.answers.filter(a => a.status === 'unmatched').length > 0 && (
                <span className="text-amber-600 font-medium">
                  {result.answers.filter(a => a.status === 'unmatched').length} unmatched
                </span>
              )}
            </div>
          </div>
        )}

        {/* ── Mobile pill tab switcher ── */}
        <div className="flex md:hidden px-3 py-2 bg-white border-b border-gray-100 flex-shrink-0">
          <div className="flex w-full bg-gray-100 rounded-full p-1">
            <button
              onClick={() => setMobileTab('questions')}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all duration-200
                ${mobileTab === 'questions'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              Questions
            </button>
            <button
              onClick={() => setMobileTab('sheet')}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all duration-200
                ${mobileTab === 'sheet'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              Answer Sheet
            </button>
          </div>
        </div>

        {/* ── Main content: cards on gray background ── */}
        <div className="flex-1 overflow-hidden p-2 sm:p-3 flex gap-2 sm:gap-3">

          {/* Left card: question list */}
          <div
            className={`
              bg-white rounded-2xl shadow-md flex-col overflow-hidden flex-shrink-0
              w-full md:w-80
              ${mobileTab === 'questions' ? 'flex' : 'hidden md:flex'}
            `}
          >
            <QuestionList
              questions={result.questions}
              answers={result.answers}
              selectedId={selectedId}
              onSelect={(qid) => { setSelectedId(qid); setMobileTab('sheet') }}
            />
          </div>

          {/* Right card: answer sheet */}
          <div
            className={`
              bg-white rounded-2xl shadow-md flex-col min-w-0 overflow-hidden flex-1
              ${mobileTab === 'sheet' ? 'flex' : 'hidden md:flex'}
            `}
          >
            {/* Selected question strip */}
            {selectedQuestion && (
              <div className="flex-shrink-0 border-b border-gray-100 px-4 py-2.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-orange-500">Q{selectedQuestion.number}</span>
                  <p className="text-sm text-gray-700 mt-0.5 line-clamp-2 leading-snug">
                    {selectedQuestion.text}
                  </p>
                  {selectedAnswer?.status === 'answered' && highlightRegions.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                      </svg>
                      Answer highlighted in green
                    </span>
                  )}
                  {selectedAnswer?.status === 'unanswered' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-red-600 bg-red-50 px-2 py-0.5 rounded-full mt-1">
                      Not answered
                    </span>
                  )}
                </div>
                {selectedAnswer?.score !== undefined && (
                  <div className="flex-shrink-0 text-right">
                    <p className="text-lg font-bold text-gray-900">
                      {selectedAnswer.score}
                      <span className="text-sm font-medium text-gray-400">
                        /{selectedAnswer.maxScore ?? selectedQuestion.maxMarks ?? '?'}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            )}

            <PdfViewer
              base64={result.answerSheetBase64}
              mimeType={result.answerSheetMimeType}
              highlightRegions={highlightRegions}
              allAnswerLabels={allAnswerLabels}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
