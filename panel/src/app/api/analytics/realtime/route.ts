export const dynamic = 'force-dynamic'

import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const store = await vcApi.loadStore()
    const onlineUserIds = new Set(store.sessions.map((s: any) => s.userId))
    const onlineUsers = store.users.filter((u: any) => onlineUserIds.has(u.id))

    // Group by server
    const usersByServer: Record<string, number> = {}
    onlineUsers.forEach((user: any) => {
      const userServers = store.servers.filter((s: any) => s.members[user.id])
      userServers.forEach((server: any) => {
        usersByServer[server.id] = (usersByServer[server.id] || 0) + 1
      })
    })

    const topServersByOnline = Object.entries(usersByServer)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 10)
      .map(([serverId, count]: any) => {
        const server = store.servers.find((s: any) => s.id === serverId)
        return { serverId, serverName: server?.name || 'Unknown', count }
      })

    return NextResponse.json({
      onlineCount: onlineUsers.length,
      totalUsers: store.users.length,
      onlinePercentage: store.users.length > 0 ? (onlineUsers.length / store.users.length) * 100 : 0,
      topServersByOnline,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Realtime analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}