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
    const serverId = searchParams.get('serverId') || undefined
    const limit = parseInt(searchParams.get('limit') || '100')

    const { vcApi } = await import('@/lib/vc-api')
    const logs = await vcApi.getAuditLogs(serverId, limit)

    // Enrich with user info
    const store = await vcApi.loadStore()
    const enrichedLogs = logs.map((log: any) => {
      const user = store.users.find((u: any) => u.id === log.userId)
      const server = log.serverId ? store.servers.find((s: any) => s.id === log.serverId) : null
      return {
        ...log,
        user: user ? { id: user.id, username: user.username, displayName: user.displayName, avatar: user.avatar } : null,
        server: server ? { id: server.id, name: server.name, icon: server.icon } : null,
      }
    })

    return NextResponse.json({ logs: enrichedLogs })
  } catch (error) {
    console.error('[API] Audit logs error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}