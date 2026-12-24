import { addDays, getTodayInTashkent } from './dates.js'

export function useDemoData(env) {
  return env.NODE_ENV !== 'development' || !env.NOTION_TOKEN || env.DEMO_MODE === 'true'
}

export function demoProjects(today = getTodayInTashkent()) {
  const date = offset => offset == null ? null : addDays(today, offset)
  const labels = { in_progress: 'In progress', refinement: 'Refinement', done: 'Done', idea: 'Idea' }
  function project(id, title, type, notes, status, start, end, due) {
    return {
      id, title, type, notes, status, statusRaw: labels[status],
      dateStart: date(start), dateEnd: date(end), deadline: date(due),
      completionDate: status === 'done' ? date(end) : null
    }
  }

  return [
    project('sky', 'Night Sky Atlas', 'Web', 'Add a constellation finder and test the red night mode outdoors.', 'in_progress', -3, 3, 4),
    project('garden', 'Pocket Garden', 'Mobile', 'Test watering reminders across time zones and simplify the plant cards.', 'refinement', -1, 1, 1),
    project('trails', 'Trail Notes', 'Web', 'Build an offline map for recording trail conditions.', 'in_progress', 2, 7, 8),
    project('clock', 'Desk Clock', 'Hardware', 'Choose a low-power display for the first prototype.', 'in_progress'),
    project('print', 'Tiny Print Lab', 'Hardware', 'Print a daily weather forecast on a thermal printer.', 'done', -7, -3),
    project('words', 'Word Relay', 'Game', 'Ship the two-player word game with a shared timer.', 'done', -12, -9),
    project('ink', 'Ink Mixer', 'Web', 'Preview ink combinations for two-color posters.', 'done', -22, -18),
    project('seeds', 'Seed Swap', 'Web', 'Match neighbors who have spare seeds to exchange.', 'idea'),
    project('moth', 'Moth Patrol', 'Game', 'Guide a moth home by switching off streetlights.', 'idea'),
    project('cloud', 'Cloud Journal', 'Mobile', 'Keep a photo diary of cloud formations.', 'idea')
  ]
}
