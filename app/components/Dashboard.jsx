'use client'

import { useCallback, useEffect, useState } from 'react'
import Greeting from '../Greeting.jsx'
import Header from './Header.jsx'
import Streak from './Streak.jsx'
import TodayProjects from './TodayProjects.jsx'
import Deadlines from './Deadlines.jsx'
import InProgress from './InProgress.jsx'
import Backlog from './Backlog.jsx'
import Activity from './Activity.jsx'
import ProjectCalendar from './ProjectCalendar.jsx'
import {
  computeStreak, computeTodayProjects, computeInProgress,
  computeBacklog, computeDeadlines
} from '../../lib/analytics.js'
import { getTodayInTashkent } from '../../lib/dates.js'

export default function Dashboard() {
  const [demo, setDemo] = useState(false)
  const [projects, setProjects] = useState(null)
  const [error, setError] = useState(null)
  const [lastSync, setLastSync] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    setRefreshing(true)
    try {
      const res = await fetch('/api/projects', { cache: 'no-store' })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'Failed to load')
      setDemo(data.demo)
      setProjects(data.projects)
      setError(null)
      setLastSync(data.fetchedAt)
    } catch (e) {
      setError(e.message || 'Network error')
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 5 * 60 * 1000)
    return () => clearInterval(t)
  }, [load])

  const today = getTodayInTashkent()
  const streak = projects ? computeStreak(projects, today) : null
  const todayProjects = projects ? computeTodayProjects(projects, today) : null
  const inProgress = projects ? computeInProgress(projects) : null
  const backlog = projects ? computeBacklog(projects) : null
  const deadlines = projects ? computeDeadlines(projects) : []

  const connected = !error

  return (
    <div className="app">
      <div className="container">
        <Header
          demo={demo}
          connected={connected}
          lastSync={lastSync}
          onRefresh={load}
          refreshing={refreshing}
        />

        <main className="main">
          <Greeting />

          {error && (
            <div className="error-banner">
              <strong>Couldn't reach Notion.</strong> {error}
              {projects && <span className="muted"> · Showing last loaded data.</span>}
            </div>
          )}

          {!projects && !error && <DashboardSkeleton />}

          {projects && (
            <>
              <Streak streak={streak} />
              <TodayProjects data={todayProjects} />

              <div className="widget-grid">
                <Activity projects={projects} />
                <Deadlines deadlines={deadlines} />
                <InProgress data={inProgress} />
                <Backlog data={backlog} />
              </div>

              <ProjectCalendar projects={projects} />
            </>
          )}
        </main>

        <footer className="footer">Notion Nation · personal dashboard</footer>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="skeleton">
      <div className="skeleton-card skeleton-streak" />
      <div className="skeleton-card skeleton-today" />
      <div className="widget-grid">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
      <div className="skeleton-card skeleton-calendar" />
    </div>
  )
}