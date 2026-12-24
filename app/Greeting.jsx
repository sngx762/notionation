'use client'

import { useEffect, useState } from 'react'
import { getGreeting } from '../lib/dates.js'

export default function Greeting() {
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [greeting, setGreeting] = useState('Good morning')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setName(localStorage.getItem('username') || '')
    setGreeting(getGreeting())
    const t = setInterval(() => setGreeting(getGreeting()), 60000)
    return () => clearInterval(t)
  }, [])

  function save() {
    const v = draft.trim()
    if (v) { localStorage.setItem('username', v); setName(v) }
    setEditing(false)
  }

  if (!mounted) {
    return (
      <div className="greeting">
        <h1 className="greeting-title">Good morning!</h1>
        <p className="greeting-sub">Your projects and upcoming deadlines</p>
      </div>
    )
  }

  if (editing) {
    return (
      <div className="greeting">
        <div className="greeting-edit">
          <input
            className="input"
            autoFocus
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') save()
              if (e.key === 'Escape') setEditing(false)
            }}
            placeholder="Your name"
          />
          <button className="btn btn-primary" onClick={save}>Save</button>
          <button className="btn" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="greeting">
      <h1 className="greeting-title">
        {greeting}{name ? `, ${name}` : ''}!
        <button
          className="btn-icon"
          title="Change name"
          onClick={() => { setDraft(name); setEditing(true) }}
        >✎</button>
      </h1>
      <p className="greeting-sub">Your projects and upcoming deadlines</p>
    </div>
  )
}