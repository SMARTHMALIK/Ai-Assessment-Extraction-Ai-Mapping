'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import UploadZone from '@/components/UploadZone'
import Sidebar from '@/components/Sidebar'
import MobileNav from '@/components/MobileNav'
import NavActions from '@/components/NavActions'
import { saveResult } from '@/lib/store'

/* ── Sparkle loading icon ──────────────────────────────────── */
function SparkleIcon() {
  return (
    <svg className="sparkle-icon" width="80" height="80" viewBox="0 0 80 80" fill="none">
      <path d="M40 8 L44 36 L72 40 L44 44 L40 72 L36 44 L8 40 L36 36 Z" fill="#F97316" />
      <circle cx="62" cy="18" r="5" fill="#FDBA74" />
      <circle cx="22" cy="62" r="3.5" fill="#FB923C" />
      <circle cx="64" cy="60" r="2.5" fill="#FED7AA" />
    </svg>
  )
}

const DOT_POSITIONS = [0, 60, 120, 180, 240, 300].map((deg, i) => ({
  bg: i % 2 === 0 ? '#F97316' : '#FED7AA',
  top: `${(50 - 47 * Math.cos((deg * Math.PI) / 180)).toFixed(2)}%`,
  left: `${(50 + 47 * Math.sin((deg * Math.PI) / 180)).toFixed(2)}%`,
}))

function TeacherAvatar() {
  return (
    <div className="relative flex items-center justify-center w-28 h-28 md:w-32 md:h-32 mx-auto mb-6 md:mb-8">
      {DOT_POSITIONS.map((pos, i) => (
        <div
          key={i}
          className="absolute w-2.5 h-2.5 md:w-3 md:h-3 rounded-full"
          style={{ background: pos.bg, top: pos.top, left: pos.left, transform: 'translate(-50%, -50%)' }}
        />
      ))}
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center shadow-lg border-4 border-white">
        <svg className="w-8 h-8 md:w-10 md:h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      </div>
    </div>
  )
}

function DesktopNav() {
  return (
    <div className="hidden md:flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white flex-shrink-0">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        <div className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Exams
        </div>
      </div>
      <NavActions />
    </div>
  )
}

/* ── Processing steps ── */
const STEPS = [
  { n: 1, label: 'Extracting questions',  sub: 'Reading question paper...' },
  { n: 2, label: 'Mapping answers',       sub: 'Locating answer regions...' },
  { n: 3, label: 'Grading responses',     sub: 'Scoring each answer...' },
]

function LoadingScreen({ step }: { step: 1 | 2 | 3 }) {
  const pct = Math.round((step / 3) * 100)
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8">
      <SparkleIcon />

      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Processing...</h2>
        <p className="text-gray-400 text-sm mt-1">
          Step {step} of 3 · {STEPS[step - 1].sub}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
          <span>{STEPS[step - 1].label}</span>
          <span>{pct}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full bg-orange-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Step list */}
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {STEPS.map(s => {
          const done = s.n < step
          const active = s.n === step
          return (
            <div key={s.n} className={`flex items-center gap-3 text-sm transition-colors ${done ? 'text-emerald-600' : active ? 'text-gray-900 font-medium' : 'text-gray-300'}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                ${done ? 'bg-emerald-500 text-white' : active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-300'}`}
              >
                {done ? (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : s.n}
              </div>
              {s.label}
              {active && (
                <div className="ml-auto w-3.5 h-3.5 rounded-full border-2 border-orange-200 border-t-orange-500"
                  style={{ animation: 'spin 0.8s linear infinite' }} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [questionPaper, setQuestionPaper] = useState<File | null>(null)
  const [answerSheet, setAnswerSheet] = useState<File | null>(null)
  const [processingStep, setProcessingStep] = useState<1 | 2 | 3 | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleProcess = useCallback(async () => {
    if (!questionPaper || !answerSheet) return
    setError(null)

    try {
      /* ── Step 1: Extract questions ── */
      setProcessingStep(1)
      const fd1 = new FormData()
      fd1.append('questionPaper', questionPaper)
      const r1 = await fetch('/api/extract-questions', { method: 'POST', body: fd1 })
      if (!r1.ok) { const e = await r1.json(); throw new Error(e.error) }
      const { questions } = await r1.json()

      /* ── Step 2: Extract & map answers ── */
      setProcessingStep(2)
      const fd2 = new FormData()
      fd2.append('answerSheet', answerSheet)
      fd2.append('questions', JSON.stringify(questions))
      const r2 = await fetch('/api/extract-answers', { method: 'POST', body: fd2 })
      if (!r2.ok) { const e = await r2.json(); throw new Error(e.error) }
      const { answers: rawAnswers, answerSheetBase64, answerSheetMimeType } = await r2.json()

      /* ── Step 3: Grade answers ── */
      setProcessingStep(3)
      const r3 = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions, answers: rawAnswers }),
      })
      if (!r3.ok) { const e = await r3.json(); throw new Error(e.error) }
      const { answers, totalScore, totalMaxScore } = await r3.json()

      /* ── Save & navigate ── */
      const id = uuidv4()
      saveResult(id, { id, questions, answers, answerSheetBase64, answerSheetMimeType, totalScore, totalMaxScore })
      router.push(`/results/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setProcessingStep(null)
    }
  }, [questionPaper, answerSheet, router])

  const isProcessing = processingStep !== null
  const canProcess = questionPaper && answerSheet && !isProcessing

  const navBar = (
    <>
      <div className="md:hidden"><MobileNav onBack={() => router.push('/')} /></div>
      <DesktopNav />
    </>
  )
  const sidebar = (
    <div className="hidden md:flex flex-col h-full">
      <Sidebar collapsed={isProcessing} />
    </div>
  )

  /* ── Loading screen ── */
  if (isProcessing) {
    return (
      <div className="flex h-screen bg-white">
        {sidebar}
        <div className="flex-1 flex flex-col">
          {navBar}
          <LoadingScreen step={processingStep!} />
        </div>
      </div>
    )
  }

  /* ── Upload screen ── */
  return (
    <div className="flex h-screen bg-gray-50">
      {sidebar}
      <div className="flex-1 flex flex-col overflow-hidden">
        {navBar}
        <main className="flex-1 overflow-y-auto">
          <div
            className="min-h-full flex flex-col items-center justify-center px-4 sm:px-8 py-8 sm:py-12"
            style={{
              backgroundColor: '#FDF7F2',
              backgroundImage: 'radial-gradient(circle, #F9C4A0 1.2px, transparent 1.2px)',
              backgroundSize: '24px 24px',
            }}
          >
            <div className="w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-md border border-orange-100">

              <div className="text-center mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                  Upload{' '}
                  <span className="text-orange-500 px-2 py-0.5 rounded-lg" style={{ background: '#FFF0E8' }}>
                    Question Paper &amp; Answer Sheets
                  </span>
                </h1>
                <p className="text-gray-400 mt-2 text-sm">Upload both files to get started</p>
              </div>

              <TeacherAvatar />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <UploadZone
                  label="Question Paper"
                  file={questionPaper}
                  onFile={setQuestionPaper}
                  onClear={() => setQuestionPaper(null)}
                />
                <UploadZone
                  label="Answer Sheet"
                  file={answerSheet}
                  onFile={setAnswerSheet}
                  onClear={() => setAnswerSheet(null)}
                />
              </div>

              {error && (
                <p className="text-red-500 text-sm text-center mb-4">{error}</p>
              )}

              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={handleProcess}
                  disabled={!canProcess}
                  className={`
                    w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-full font-semibold text-sm transition-all duration-200
                    ${canProcess
                      ? 'bg-gray-900 text-white hover:bg-gray-800 shadow-md active:scale-95'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  Start Mapping
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
                <p className="text-xs text-gray-400 text-center">
                  Once both files are uploaded, you&apos;ll be able to map answers with questions
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
