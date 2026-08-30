'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { AnswerRegion } from '@/types'

interface QLabel {
  questionNumber: string
  regions: AnswerRegion[]
}

interface Props {
  base64: string
  mimeType: string
  /** Regions for the currently selected answer (green highlight) */
  highlightRegions: AnswerRegion[]
  /** All answered questions — shown with Q labels on the sheet */
  allAnswerLabels?: QLabel[]
}

const DEFAULT_SCALE = 1.4

export default function PdfViewer({ base64, mimeType, highlightRegions, allAnswerLabels = [] }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale] = useState(DEFAULT_SCALE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isImage = mimeType.startsWith('image/')

  // Auto-navigate to first page of highlighted region when selection changes
  useEffect(() => {
    if (highlightRegions.length > 0) {
      setCurrentPage(highlightRegions[0].page)
    }
  }, [highlightRegions])

  const renderPage = useCallback(async (pageNum: number) => {
    if (isImage) return
    const canvas = canvasRef.current
    if (!canvas) return

    try {
      setLoading(true)
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc =
        `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`

      const data = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
      const pdf = await pdfjs.getDocument({ data }).promise

      setNumPages(pdf.numPages)

      const page = await pdf.getPage(pageNum)
      const viewport = page.getViewport({ scale })

      canvas.width = viewport.width
      canvas.height = viewport.height

      const ctx = canvas.getContext('2d')!
      // pdfjs-dist v4 requires canvas in RenderParameters
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await page.render({ canvasContext: ctx, viewport, canvas } as any).promise
      setLoading(false)
    } catch (err) {
      console.error('PDF render error:', err)
      setError('Failed to render page')
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base64, isImage, scale])

  // Initial load: get page count
  useEffect(() => {
    if (isImage) { setNumPages(1); setLoading(false); return }

    async function init() {
      try {
        const pdfjs = await import('pdfjs-dist')
        pdfjs.GlobalWorkerOptions.workerSrc =
          `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`
        const data = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
        const pdf = await pdfjs.getDocument({ data }).promise
        setNumPages(pdf.numPages)
      } catch {
        setError('Failed to load PDF')
      }
    }
    init()
  }, [base64, isImage])

  // Render whenever current page changes
  useEffect(() => {
    if (!isImage && numPages > 0) {
      renderPage(currentPage)
    }
  }, [currentPage, numPages, renderPage, isImage])

  /* Highlights and Q labels for the current page */
  const currentHighlights = highlightRegions.filter(r => r.page === currentPage)
  const currentLabels = allAnswerLabels.flatMap(q =>
    q.regions
      .filter(r => r.page === currentPage)
      .map(r => ({ ...r, questionNumber: q.questionNumber }))
  )

  /* ── Image viewer ── */
  if (isImage) {
    const imgSrc = `data:${mimeType};base64,${base64}`
    const imgHighlights = highlightRegions.filter(r => r.page === 1)
    const imgLabels = allAnswerLabels.flatMap(q =>
      q.regions.filter(r => r.page === 1).map(r => ({ ...r, questionNumber: q.questionNumber }))
    )

    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <ViewerHeader currentPage={1} numPages={1} onPrev={() => {}} onNext={() => {}} />
        <div className="flex-1 overflow-auto bg-gray-100 p-4 flex justify-center">
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgSrc} alt="Answer sheet" className="block rounded shadow-md max-w-3xl" />
            <Overlays highlights={imgHighlights} labels={imgLabels} />
          </div>
        </div>
      </div>
    )
  }

  /* ── PDF viewer ── */
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ViewerHeader
        currentPage={currentPage}
        numPages={numPages}
        onPrev={() => setCurrentPage(p => Math.max(1, p - 1))}
        onNext={() => setCurrentPage(p => Math.min(numPages, p + 1))}
      />

      <div className="flex-1 overflow-auto bg-gray-100 p-4 flex justify-center">
        {error ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        ) : (
          <div className="relative inline-block">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full border-2 border-orange-200 border-t-orange-500"
                    style={{ animation: 'spin 0.8s linear infinite' }}
                  />
                  <p className="text-xs text-gray-400">Loading page...</p>
                </div>
              </div>
            )}
            <canvas ref={canvasRef} className="block rounded shadow-md" />
            {!loading && <Overlays highlights={currentHighlights} labels={currentLabels} />}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Viewer header: "Answer Sheet | — 100% — | < Page X of Y >" ── */
function ViewerHeader({
  currentPage, numPages, onPrev, onNext,
}: {
  currentPage: number
  numPages: number
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="flex items-center justify-between px-5 py-2.5 bg-gray-900 flex-shrink-0 rounded-t-2xl">
      <h3 className="text-sm font-semibold text-white">Answer Sheet</h3>
      <div className="flex items-center gap-3 text-sm text-gray-300">
        <span className="text-xs text-gray-400">— 100% —</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onPrev}
            disabled={currentPage <= 1}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-xs font-medium whitespace-nowrap text-gray-200">
            Page {currentPage} of {numPages || '…'}
          </span>
          <button
            onClick={onNext}
            disabled={currentPage >= numPages}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Overlay: green highlight + orange Q labels ── */
interface OverlayRegion {
  yMin: number; xMin: number; yMax: number; xMax: number
  questionNumber?: string
}

function Overlays({
  highlights,
  labels,
}: {
  highlights: AnswerRegion[]
  labels: OverlayRegion[]
}) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Q labels for all answers on this page (always visible) */}
      {labels.map((r, i) => (
        <div
          key={`label-${i}`}
          className="absolute border border-gray-300/60 rounded-lg"
          style={{
            top: `${r.yMin / 10}%`,
            left: `${r.xMin / 10}%`,
            width: `${(r.xMax - r.xMin) / 10}%`,
            height: `${(r.yMax - r.yMin) / 10}%`,
          }}
        >
          {r.questionNumber && (
            <span
              className="absolute -top-3 -left-1 text-[10px] font-bold text-white px-1.5 py-0.5 rounded"
              style={{ background: '#F97316' }}
            >
              Q{r.questionNumber}
            </span>
          )}
        </div>
      ))}

      {/* Green highlight for selected answer */}
      {highlights.map((r, i) => (
        <div
          key={`hl-${i}`}
          className="absolute rounded-lg"
          style={{
            top: `${r.yMin / 10}%`,
            left: `${r.xMin / 10}%`,
            width: `${(r.xMax - r.xMin) / 10}%`,
            height: `${(r.yMax - r.yMin) / 10}%`,
            background: 'rgba(34, 197, 94, 0.12)',
            border: '2px solid rgba(34, 197, 94, 0.8)',
          }}
        />
      ))}
    </div>
  )
}
