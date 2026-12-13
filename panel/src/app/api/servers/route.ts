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
    const page = parseInt(searchParams.get('page') || '0')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')
    const search = searchParams.get('search') || undefined

    const { servers, total } = await vcApi.getServersPaginated(page, pageSize, search)

    // Add member counts
    const serversWithCounts = servers.map(server => ({
      ...server,
      memberCount: Object.keys(server.members).length,
      channelCount: server.channels.length,
      roleCount: server.roles.length,
    }))

    return NextResponse.json({ servers: serversWithCounts, total, page, pageSize })
  } catch (error) {
    console.error('[API] Servers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}