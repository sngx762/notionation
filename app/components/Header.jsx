'use client'

import { useEffect, useState } from 'react'
import { getTodayInTashkent } from '../../lib/dates.js'

export default function Header({ demo, connected, lastSync, onRefresh, refreshing }) {
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(getTodayInTashkent())
  }, [])

  return (
    <header className="header">
      <div className="header-left">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="var(--accent)" />
            <path d="M8 21V7l12 14V7" stroke="white" fill="none" strokeWidth="2.6" strokeLinejoin="round" />
          </svg>
          <span className="brand-name">Notion Nation</span>
        </div>
        <div className="header-date">{today ? prettyDate(today) : ''}</div>
      </div>
      <div className="header-right">
        <div className={`conn ${connected ? 'conn-ok' : 'conn-err'}`}>
          <span className="conn-dot" />
          {!connected ? 'Offline' : demo ? 'Demo workspace' : lastSync ? 'Notion connected' : 'Loading…'}
        </div>
        {lastSync && <div className="sync-time">Synced {timeAgo(lastSync)}</div>}
        <button className="btn" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
    </header>
  )
}

function prettyDate(dateStr) {
  return new Date(dateStr + 'T12:00:00Z').toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC'
  })
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}