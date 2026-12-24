'use client'

import { useEffect, useState } from 'react'
import { getTodayInTashkent } from '../../lib/dates.js'

export default function Header({ connected, lastSync, onRefresh, refreshing }) {
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(getTodayInTashkent())
  }, [])

  return (
    <header className="header">
      <div className="header-left">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-name">Notion Nation</span>
        </div>
        <div className="header-date">{today ? prettyDate(today) : ''}</div>
      </div>
      <div className="header-right">
        <div className={`conn ${connected ? 'conn-ok' : 'conn-err'}`}>
          <span className="conn-dot" />
          {connected ? 'Notion connected' : 'Notion unavailable'}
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