import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeStreak, computeTodayProjects, computeInProgress,
  computeBacklog, computeActivity, colorForId
} from '../lib/analytics.js'

const p = (o = {}) => ({
  id: o.id || Math.random().toString(36),
  title: o.title || 'P',
  status: o.status || 'in_progress',
  dateStart: o.dateStart ?? null,
  dateEnd: o.dateEnd ?? null,
  deadline: o.deadline ?? null,
  type: o.type ?? null,
  ...o
})

test('computeStreak counts consecutive active days', () => {
  const today = '2024-06-15'
  const projects = [p({ dateStart: '2024-06-10', dateEnd: '2024-06-15' })]
  const s = computeStreak(projects, today)
  assert.equal(s.current, 6)
  assert.equal(s.longest, 6)
  assert.equal(s.last7.length, 7)
  assert.equal(s.last7[6].active, true)
})

test('computeStreak gap breaks current streak', () => {
  const today = '2024-06-15'
  const projects = [p({ dateStart: '2024-06-10', dateEnd: '2024-06-12' })]
  const s = computeStreak(projects, today)
  assert.equal(s.current, 0)
  assert.equal(s.longest, 3)
})

test('computeStreak ignores future dates', () => {
  const today = '2024-06-15'
  const projects = [p({ dateStart: '2024-06-13', dateEnd: '2024-06-20' })]
  const s = computeStreak(projects, today)
  assert.equal(s.current, 3)
})

test('computeTodayProjects separates scheduled and unscheduled', () => {
  const today = '2024-06-15'
  const projects = [
    p({ id: '1', status: 'in_progress', dateStart: '2024-06-10', dateEnd: '2024-06-20' }),
    p({ id: '2', status: 'in_progress' }),
    p({ id: '3', status: 'done', dateStart: '2024-06-10', dateEnd: '2024-06-20' }),
    p({ id: '4', status: 'refinement', dateStart: '2024-06-15' })
  ]
  const r = computeTodayProjects(projects, today)
  assert.equal(r.scheduled.length, 2)
  assert.equal(r.unscheduled.length, 1)
})

test('computeInProgress counts durations inclusively', () => {
  const projects = [
    p({ status: 'in_progress', dateStart: '2024-01-01', dateEnd: '2024-01-05' }),
    p({ status: 'refinement', dateStart: '2024-01-01', dateEnd: '2024-01-03' }),
    p({ status: 'done' })
  ]
  const r = computeInProgress(projects)
  assert.equal(r.inProgress.length, 1)
  assert.equal(r.refinement.length, 1)
  assert.equal(r.totalDays, 8)
})

test('computeBacklog groups by type', () => {
  const projects = [
    p({ status: 'idea', type: 'бот 🤖' }),
    p({ status: 'idea', type: 'бот 🤖' }),
    p({ status: 'idea', type: 'сайт 🧭' })
  ]
  const r = computeBacklog(projects)
  assert.equal(r.ideas.length, 3)
  assert.equal(r.types['бот 🤖'], 2)
  assert.equal(r.types['сайт 🧭'], 1)
})

test('computeActivity totals started/completed/active', () => {
  const today = '2024-06-15'
  const projects = [
    p({ status: 'in_progress', dateStart: '2024-06-14', dateEnd: '2024-06-16' }),
    p({ status: 'done', dateStart: '2024-06-10', dateEnd: '2024-06-15' })
  ]
  const r = computeActivity(projects, today, 7)
  assert.equal(r.days.length, 7)
  assert.equal(r.totals.started, 2)
  assert.equal(r.totals.completed, 1)
  assert.equal(r.totals.activeDays, 6)
})

test('colorForId is deterministic', () => {
  const id = 'abc-123-def'
  const c1 = colorForId(id)
  const c2 = colorForId(id)
  assert.equal(c1, c2)
  assert.match(c1, /^#[0-9A-Fa-f]{6}$/)
})
