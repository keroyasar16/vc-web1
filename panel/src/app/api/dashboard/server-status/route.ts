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

    const store = await vcApi.loadStore()
    const now = Date.now()

    // Calculate metrics from actual store data
    const totalServers = store.servers.length
    const totalUsers = store.users.length
    const onlineUsers = new Set(store.sessions.map((s: any) => s.userId)).size
    const activeSessions = store.sessions.length

    // Memory/storage estimation
    const storeSize = JSON.stringify(store).length

    // Voice connections would need WebSocket - using 0 as placeholder
    const activeVoiceConnections = 0

    // Recent activity counts
    const dayMs = 24 * 60 * 60 * 1000
    const recentMessages = store.messages.filter((m: any) => now - new Date(m.createdAt).getTime() < dayMs).length

    // System metrics (process-based since we can't access VC server process directly)
    const memUsage = process.memoryUsage()
    const cpuUsage = process.cpuUsage()

    return NextResponse.json({
      serverStatus: 'online',
      vcServerUrl: process.env.VC_SERVER_URL || 'http://localhost:3000',
      uptime: process.uptime(),
      totalServers,
      totalUsers,
      onlineUsers,
      activeSessions,
      activeVoiceConnections,
      messagesLast24h: recentMessages,
      storageUsed: storeSize,
      memory: {
        rss: memUsage.rss,
        heapUsed: memUsage.heapUsed,
        heapTotal: memUsage.heapTotal,
        external: memUsage.external,
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Server status error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}