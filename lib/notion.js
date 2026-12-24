import { Client } from '@notionhq/client'

const notion = new Client({ auth: process.env.NOTION_TOKEN })

const STATUS_MAP = {
  'идея': 'idea',
  'в работе': 'in_progress',
  'готово': 'done',
  'заброшено': 'abandoned',
  'доработка': 'refinement'
}

function normalizeStatus(raw) {
  if (!raw) return 'unknown'
  const lower = raw.toLowerCase()
  for (const [key, val] of Object.entries(STATUS_MAP)) {
    if (lower.includes(key)) return val
  }
  return 'unknown'
}

const plain = arr => (arr || []).map(t => t.plain_text).join('').trim()

function getTitle(prop) {
  if (!prop) return ''
  if (prop.type === 'title') return plain(prop.title)
  return ''
}
function getSelect(prop) {
  if (!prop) return null
  if (prop.type === 'select') return prop.select?.name || null
  if (prop.type === 'status') return prop.status?.name || null
  if (prop.type === 'rich_text') return plain(prop.rich_text) || null
  return null
}
function getDate(prop) {
  if (!prop || prop.type !== 'date' || !prop.date) return { start: null, end: null }
  return { start: prop.date.start || null, end: prop.date.end || null }
}
function getNumber(prop) {
  if (!prop) return null
  if (prop.type === 'number') return prop.number
  if (prop.type === 'rich_text') {
    const t = plain(prop.rich_text)
    if (!t) return null
    const n = parseFloat(t.replace(',', '.'))
    return Number.isFinite(n) ? n : null
  }
  return null
}
function getUrl(prop) {
  if (!prop) return null
  if (prop.type === 'url') return prop.url
  if (prop.type === 'rich_text') return plain(prop.rich_text) || null
  return null
}
function getRichText(prop) {
  if (!prop) return ''
  if (prop.type === 'rich_text') return plain(prop.rich_text)
  return ''
}

function parsePage(page) {
  const p = page.properties || {}
  const period = getDate(p['Период работы'])
  const completion = getDate(p['Дата завершения'])
  const statusRaw = getSelect(p.Status) || ''
  return {
    id: page.id,
    title: getTitle(p.Name) || 'Untitled',
    status: normalizeStatus(statusRaw),
    statusRaw,
    dateStart: period.start,
    dateEnd: period.end,
    completionDate: completion.start,
    deadline: getDate(p.Deadline || p['Дедлайн']).start,
    timeSpent: getNumber(p['времени затрачено ']) ?? getNumber(p['времени затрачено']),
    notes: getRichText(p.Notes),
    type: getSelect(p['тип']) || null,
    link: getUrl(p.Link),
    drive: getUrl(p['Google Drive']),
    url: page.url,
    lastEdited: page.last_edited_time
  }
}

async function queryAll() {
  let dataSourceId = process.env.NOTION_DATA_SOURCE_ID
  if (!dataSourceId) {
    const database = await notion.databases.retrieve({
      database_id: process.env.NOTION_DATABASE_ID
    })
    if (database.data_sources?.length !== 1) {
      throw new Error('Укажите NOTION_DATA_SOURCE_ID для нужного источника данных в Notion')
    }
    dataSourceId = database.data_sources[0].id
  }

  const results = []
  let cursor
  do {
    const res = await notion.dataSources.query({
      data_source_id: dataSourceId,
      start_cursor: cursor,
      page_size: 100
    })
    results.push(...res.results)
    cursor = res.has_more ? res.next_cursor : undefined
  } while (cursor)
  return results
}

export async function fetchProjects() {
  if (!process.env.NOTION_TOKEN) throw new Error('NOTION_TOKEN is not set')
  if (!process.env.NOTION_DATA_SOURCE_ID && !process.env.NOTION_DATABASE_ID) {
    throw new Error('NOTION_DATA_SOURCE_ID or NOTION_DATABASE_ID must be set')
  }
  const pages = await queryAll()
  return pages
    .filter(r => r.object === 'page' && !r.archived && !r.in_trash)
    .map(parsePage)
}
