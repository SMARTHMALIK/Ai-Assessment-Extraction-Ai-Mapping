'use client'

import { useState, useEffect, useRef } from 'react'

interface Props {
  onBack?: () => void
}

const MENU_ITEMS = [
  { label: 'Home',         soon: true  },
  { label: 'My Classroom', soon: true  },
  { label: 'Assignments',  soon: true  },
  { label: 'Exams',        active: true },
  { label: 'My Library',   soon: true  },
]

export default function MobileNav({ onBack }: Props) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  /* Lock body scroll when menu open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      {/* ── Top bar ──────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 flex-shrink-0">

        {/* Left: back + logo */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 active:opacity-70 transition-opacity"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <div className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center shadow-sm">
            <span className="text-white font-black text-xs tracking-tight">V</span>
          </div>
          <span className="font-bold text-gray-900 text-base">VedaAI</span>
        </button>

        {/* Right: bell, avatar, hamburger */}
        <div className="flex items-center gap-1">

          {/* Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(o => !o)}
              className="w-9 h-9 flex items-center justify-center relative"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-orange-500" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-800">Notifications</p>
                  <span className="text-[10px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">0 new</span>
                </div>
                <div className="flex flex-col items-center justify-center py-8 gap-2">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-700">No notifications yet</p>
                  <p className="text-xs text-gray-400">You&apos;re all caught up!</p>
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
            <span className="text-xs font-bold text-orange-600">M</span>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(true)}
            className="w-9 h-9 flex items-center justify-center"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Slide-in nav panel ────────────────────── */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />

          {/* Panel */}
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-white flex flex-col shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center">
                  <span className="text-white font-black text-xs">V</span>
                </div>
                <span className="font-bold text-gray-900">VedaAI</span>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* AI Toolkit pill */}
            <div className="px-3 py-3 border-b border-gray-100">
              <button className="w-full flex items-center gap-2 bg-gray-900 text-white text-xs font-semibold px-3 py-2.5 rounded-full">
                <svg className="w-3.5 h-3.5 text-orange-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z"/>
                </svg>
                AI Teacher&apos;s Toolkit
              </button>
            </div>

            {/* Nav items */}
            <nav className="flex-1 py-2">
              {MENU_ITEMS.map(item => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between px-4 py-3 transition-colors
                    ${item.active
                      ? 'bg-gray-100 text-gray-900 font-semibold'
                      : 'text-gray-400 cursor-not-allowed'
                    }`}
                >
                  <span className="text-sm">{item.label}</span>
                  {item.soon && (
                    <span className="text-[9px] font-bold bg-orange-100 text-orange-500 px-1.5 py-0.5 rounded-full">Soon</span>
                  )}
                </div>
              ))}
            </nav>

            {/* School info */}
            <div className="border-t border-gray-100 p-4 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">Delhi Public School</p>
                <p className="text-[10px] text-gray-400">Delhi, India</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
