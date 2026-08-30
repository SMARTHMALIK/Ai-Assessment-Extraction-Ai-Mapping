'use client'

import { useState, useEffect, useRef } from 'react'

type Panel = 'notif' | 'help' | 'tools' | 'profile' | null

function BellIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  )
}

/* Small floating card shared by all dropdowns */
function DropdownCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden ${className}`}>
      {children}
    </div>
  )
}

/* "Coming soon" chip used inside panels */
function SoonChip() {
  return (
    <span className="text-[10px] font-semibold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
      Coming soon
    </span>
  )
}

export default function NavActions() {
  const [open, setOpen] = useState<Panel>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  /* Close when clicking outside */
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function toggle(panel: Panel) {
    setOpen(prev => (prev === panel ? null : panel))
  }

  return (
    <div ref={containerRef} className="flex items-center gap-2">

      {/* ── Help ─────────────────────────────────── */}
      <div className="relative">
        <button
          onClick={() => toggle('help')}
          className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors
            ${open === 'help' ? 'bg-gray-100 text-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
          title="Help"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>

        {open === 'help' && (
          <DropdownCard className="w-60">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-800">Help Center</p>
              <SoonChip />
            </div>
            <div className="px-4 py-4 flex flex-col gap-2">
              {['Getting started guide', 'Video tutorials', 'FAQs', 'Contact support'].map(item => (
                <div key={item} className="flex items-center justify-between py-1.5 text-sm text-gray-500 cursor-not-allowed">
                  <span>{item}</span>
                  <svg className="w-3.5 h-3.5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              ))}
            </div>
          </DropdownCard>
        )}
      </div>

      {/* ── Notifications ────────────────────────── */}
      <div className="relative">
        <button
          onClick={() => toggle('notif')}
          className={`w-8 h-8 flex items-center justify-center rounded-lg relative transition-colors
            ${open === 'notif' ? 'bg-gray-100 text-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
          title="Notifications"
        >
          <BellIcon />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
        </button>

        {open === 'notif' && (
          <DropdownCard className="w-72">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-800">Notifications</p>
              <span className="text-[10px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">0 new</span>
            </div>
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-300">
                <BellIcon />
              </div>
              <p className="text-sm font-medium text-gray-700">No notifications yet</p>
              <p className="text-xs text-gray-400">You&apos;re all caught up!</p>
            </div>
            <div className="border-t border-gray-100 px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-gray-400">Notification settings</span>
              <SoonChip />
            </div>
          </DropdownCard>
        )}
      </div>

      {/* ── AI Tools ─────────────────────────────── */}
      <div className="relative">
        <button
          onClick={() => toggle('tools')}
          className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors
            ${open === 'tools' ? 'bg-orange-50 text-orange-500' : 'text-orange-400 hover:bg-orange-50'}`}
          title="AI Tools"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2zM5 17l.75 2.25L8 20l-2.25.75L5 23l-.75-2.25L2 20l2.25-.75L5 17zM19 17l.75 2.25L22 20l-2.25.75L19 23l-.75-2.25L16 20l2.25-.75L19 17z"/>
          </svg>
        </button>

        {open === 'tools' && (
          <DropdownCard className="w-64">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-800">AI Teacher&apos;s Toolkit</p>
              <SoonChip />
            </div>
            <div className="px-4 py-4 flex flex-col gap-3">
              {[
                { icon: '✍️', label: 'Auto-grade essays' },
                { icon: '📊', label: 'Performance analytics' },
                { icon: '🎯', label: 'Personalised feedback' },
                { icon: '📝', label: 'Question bank generator' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3 text-sm text-gray-400 cursor-not-allowed">
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                  <span className="ml-auto text-[10px] font-medium bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full">Soon</span>
                </div>
              ))}
            </div>
          </DropdownCard>
        )}
      </div>

      {/* ── Profile ──────────────────────────────── */}
      <div className="relative hidden sm:block">
        <button
          onClick={() => toggle('profile')}
          className={`flex items-center gap-2 px-2 py-1 rounded-lg transition-colors
            ${open === 'profile' ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
        >
          <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-orange-600">S</span>
          </div>
          <span className="text-sm font-medium text-gray-700">Smarth Malik</span>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform duration-150 ${open === 'profile' ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {open === 'profile' && (
          <DropdownCard className="w-56">
            {/* User info */}
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-orange-600">S</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Smarth Malik</p>
                  <p className="text-xs text-gray-400">Teacher · Delhi Public School</p>
                </div>
              </div>
            </div>
            {/* Menu items */}
            <div className="py-1">
              {[
                { label: 'My Profile', soon: true },
                { label: 'Account Settings', soon: true },
                { label: 'Privacy & Security', soon: true },
              ].map(item => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-4 py-2 text-sm text-gray-500 cursor-not-allowed hover:bg-gray-50"
                >
                  <span>{item.label}</span>
                  {item.soon && <SoonChip />}
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 py-1">
              <div className="flex items-center justify-between px-4 py-2 text-sm text-gray-400 cursor-not-allowed hover:bg-gray-50">
                <span>Sign out</span>
                <SoonChip />
              </div>
            </div>
          </DropdownCard>
        )}
      </div>

    </div>
  )
}
