import { NextResponse } from 'next/server'
import { fetchProjects } from '../../../lib/notion.js'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const projects = await fetchProjects()
    return NextResponse.json({
      ok: true,
      projects,
      fetchedAt: new Date().toISOString()
    })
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