export const dynamic = 'force-dynamic'

import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || undefined
    const page = parseInt(searchParams.get('page') || '0')
    const pageSize = parseInt(searchParams.get('pageSize') || '50')

    const { vcApi } = await import('@/lib/vc-api')
    const reports = await vcApi.getReports(status)

    // Enrich with user info
    const store = await vcApi.loadStore()
    const enrichedReports = reports.map((report: any) => {
      const reporter = store.users.find((u: any) => u.id === report.reporterId)
      const reported = store.users.find((u: any) => u.id === report.reportedUserId)
      const server = report.serverId ? store.servers.find((s: any) => s.id === report.serverId) : null
      const channel = server?.channels.find((c: any) => c.id === report.channelId)
      const moderator = report.moderatorId ? store.users.find((u: any) => u.id === report.moderatorId) : null
      return {
        ...report,
        reporter: reporter ? { id: reporter.id, username: reporter.username, displayName: reporter.displayName, avatar: reporter.avatar } : null,
        reported: reported ? { id: reported.id, username: reported.username, displayName: reported.displayName, avatar: reported.avatar } : null,
        server: server ? { id: server.id, name: server.name, icon: server.icon } : null,
        channel: channel ? { id: channel.id, name: channel.name, type: channel.type } : null,
        moderator: moderator ? { id: moderator.id, username: moderator.username, displayName: moderator.displayName } : null,
      }
    })

    const total = enrichedReports.length
    const start = page * pageSize
    return NextResponse.json({
      reports: enrichedReports.slice(start, start + pageSize),
      total,
      page,
      pageSize,
    })
  } catch (error) {
    console.error('[API] Reports error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { reportId, status, note } = body

    if (!reportId || !status || !['resolved', 'dismissed'].includes(status)) {
      return NextResponse.json({ error: 'reportId and valid status (resolved/dismissed) are required' }, { status: 400 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const result = await vcApi.resolveReport(reportId, session.user.id, status, note)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API] Resolve report error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}