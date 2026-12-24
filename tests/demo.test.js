import test from 'node:test'
import assert from 'node:assert/strict'
import { demoProjects, useDemoData } from '../lib/demo.js'
import { computeTodayProjects } from '../lib/analytics.js'

test('production stays in demo mode even with private environment variables', () => {
  const env = { NOTION_TOKEN: 'fake', DEMO_MODE: 'false' }
  assert.equal(useDemoData({ ...env, NODE_ENV: 'production' }), true)
  assert.equal(useDemoData({ ...env, NODE_ENV: 'development' }), false)
  assert.equal(useDemoData({ NODE_ENV: 'development' }), true)
  assert.equal(useDemoData({ ...env, NODE_ENV: 'development', DEMO_MODE: 'true' }), true)
})

test('sample projects follow today across year boundaries without external links', () => {
  const today = '2027-01-01'
  const projects = demoProjects(today)
  const { scheduled, unscheduled } = computeTodayProjects(projects, today)
  assert.equal(scheduled.length, 2)
  assert.equal(unscheduled.length, 1)
  assert.ok(projects.every(p => !p.url && !p.drive && !p.link))
  assert.equal(projects[0].dateStart, '2026-12-29')
})
