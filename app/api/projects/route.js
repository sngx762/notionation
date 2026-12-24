import { NextResponse } from 'next/server'
import { demoProjects, useDemoData } from '../../../lib/demo.js'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const demo = useDemoData(process.env)
    const projects = demo
      ? demoProjects()
      : await (await import('../../../lib/notion.js')).fetchProjects()
    return NextResponse.json({
      ok: true,
      demo,
      projects,
      fetchedAt: new Date().toISOString()
    }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Notion API error:', err?.code || err?.message)
    const status =
      err?.code === 'unauthorized' ? 401 :
      err?.code === 'object_not_found' ? 404 :
      err?.code === 'rate_limited' ? 429 : 500
    return NextResponse.json({
      ok: false,
      error: err?.message || 'Failed to fetch Notion data',
      code: err?.code || 'unknown'
    }, { status })
  }
}