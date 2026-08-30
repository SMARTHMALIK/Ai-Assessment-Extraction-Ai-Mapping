'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

/* ── Icons ── */
function HomeIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
}
function ClassroomIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
}
function AssignmentIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
}
function ExamIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
}
function LibraryIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
}
function SchoolIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
}
function SparkleIcon({ cls = 'w-4 h-4' }: { cls?: string }) {
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2zM5 17l.75 2.25L8 20l-2.25.75L5 23l-.75-2.25L2 20l2.25-.75L5 17zM19 17l.75 2.25L22 20l-2.25.75L19 23l-.75-2.25L16 20l2.25-.75L19 17z"/>
    </svg>
  )
}

const NAV_ITEMS = [
  { icon: HomeIcon,       label: 'Home'         },
  { icon: ClassroomIcon,  label: 'My Classroom' },
  { icon: AssignmentIcon, label: 'Assignments'  },
  { icon: ExamIcon,       label: 'Exams', active: true },
  { icon: LibraryIcon,    label: 'My Library'   },
]

/* "Coming soon" popup — fixed-position so it escapes overflow:hidden */
function ComingSoonTooltip({
  label, anchorY, sidebarWidth,
}: {
  label: string
  anchorY: number
  sidebarWidth: number
}) {
  return (
    <div
      style={{
        position: 'fixed',
        top: anchorY - 38,
        left: sidebarWidth + 8,
        zIndex: 200,
      }}
      className="w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden pointer-events-none"
    >
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <span className="text-[10px] font-bold bg-orange-100 text-orange-500 px-2 py-0.5 rounded-full">
          Coming soon
        </span>
      </div>
      <div className="px-4 py-3">
        <p className="text-xs text-gray-400 leading-relaxed">
          This section is under development. Stay tuned for updates!
        </p>
      </div>
    </div>
  )
}

interface Props { collapsed?: boolean }

export default function Sidebar({ collapsed: initialCollapsed = false }: Props) {
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(initialCollapsed)
  const [tooltip, setTooltip] = useState<{ label: string; y: number } | null>(null)
  const asideRef = useRef<HTMLElement>(null)

  const sidebarWidth = collapsed ? 60 : 224

  /* Close tooltip on outside click */
  useEffect(() => {
    if (!tooltip) return
    function handler(e: MouseEvent) {
      if (asideRef.current && !asideRef.current.contains(e.target as Node)) {
        setTooltip(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [tooltip])

  /* Close tooltip when sidebar collapses/expands */
  useEffect(() => { setTooltip(null) }, [collapsed])

  function handleNavClick(e: React.MouseEvent<HTMLElement>, label: string) {
    if (tooltip?.label === label) { setTooltip(null); return }
    const rect = e.currentTarget.getBoundingClientRect()
    setTooltip({ label, y: rect.top + rect.height / 2 })
  }

  return (
    <>
      <aside
        ref={asideRef}
        className="flex flex-col bg-white border-r border-gray-200 flex-shrink-0 h-full overflow-hidden transition-all duration-200"
        style={{ width: sidebarWidth }}
      >
        {collapsed ? (
          /* ══════════ Collapsed ══════════ */
          <>
            {/* V logo */}
            <div className="flex items-center justify-center pt-4 pb-3">
              <button
                onClick={() => router.push('/')}
                className="w-9 h-9 rounded-xl bg-gray-900 flex items-center justify-center shadow-sm"
              >
                <span className="text-white font-black text-sm tracking-tight">V</span>
              </button>
            </div>

            {/* AI Toolkit icon */}
            <div className="flex items-center justify-center pb-3 border-b border-gray-100">
              <button
                title="AI Teacher's Toolkit"
                className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center shadow-md ring-2 ring-orange-400/60 hover:ring-orange-400 transition-all"
              >
                <SparkleIcon cls="w-[18px] h-[18px] text-orange-400" />
              </button>
            </div>

            {/* Nav icons */}
            <nav className="flex-1 flex flex-col items-center py-3 gap-1.5">
              {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  title={active ? label : undefined}
                  onClick={active ? undefined : (e) => handleNavClick(e, label)}
                  className={`relative w-10 h-10 flex items-center justify-center rounded-xl transition-colors select-none
                    ${active
                      ? 'bg-gray-100 text-gray-900 cursor-default'
                      : tooltip?.label === label
                        ? 'bg-orange-50 text-orange-500 cursor-pointer'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700 cursor-pointer'
                    }
                  `}
                >
                  <Icon cls="w-5 h-5" />
                </div>
              ))}
            </nav>

            {/* School badge */}
            <div className="flex items-center justify-center pb-2 border-t border-gray-100 pt-2">
              <div title="Delhi Public School" className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                <SchoolIcon cls="w-5 h-5 text-gray-600" />
              </div>
            </div>

            {/* Expand button */}
            <div className="flex items-center justify-center py-2.5">
              <button
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
          </>
        ) : (
          /* ══════════ Expanded ══════════ */
          <>
            {/* Header */}
            <div className="flex items-center gap-2 px-3 py-4 border-b border-gray-100">
              <button
                onClick={() => router.push('/')}
                className="w-8 h-8 rounded-xl bg-gray-900 flex items-center justify-center flex-shrink-0 shadow-sm"
              >
                <span className="text-white font-black text-sm">V</span>
              </button>
              <span className="font-bold text-base text-gray-900 flex-1 truncate">VedaAI</span>
              <button
                onClick={() => setCollapsed(true)}
                title="Collapse sidebar"
                className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors flex-shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7M19 19l-7-7 7-7"/>
                </svg>
              </button>
            </div>

            {/* AI Teacher's Toolkit pill — no Soon badge */}
            <div className="px-3 pt-3 pb-1">
              <button className="w-full flex items-center gap-2 bg-gray-900 text-white text-xs font-semibold px-3 py-2.5 rounded-full shadow-sm hover:bg-gray-800 transition-colors">
                <SparkleIcon cls="w-3.5 h-3.5 text-orange-400" />
                AI Teacher&apos;s Toolkit
              </button>
            </div>

            {/* Nav with labels */}
            <nav className="flex-1 py-2">
              {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  onClick={active ? undefined : (e) => handleNavClick(e, label)}
                  className={`flex items-center gap-3 mx-2 px-2.5 py-2 rounded-xl transition-colors select-none
                    ${active
                      ? 'bg-gray-100 text-gray-900 font-semibold cursor-default'
                      : tooltip?.label === label
                        ? 'bg-orange-50 text-orange-500 cursor-pointer'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 cursor-pointer'
                    }
                  `}
                >
                  <Icon cls="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm flex-1">{label}</span>
                </div>
              ))}
            </nav>

            {/* School info */}
            <div className="border-t border-gray-100 p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <SchoolIcon cls="w-4 h-4 text-gray-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">Delhi Public School</p>
                <p className="text-[10px] text-gray-400 truncate">Delhi, India</p>
              </div>
            </div>
          </>
        )}
      </aside>

      {/* Fixed tooltip rendered outside aside so it escapes overflow:hidden */}
      {tooltip && (
        <ComingSoonTooltip
          label={tooltip.label}
          anchorY={tooltip.y}
          sidebarWidth={sidebarWidth}
        />
      )}
    </>
  )
}
