export const dynamic = 'force-dynamic'

import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { vcApi } = await import('@/lib/vc-api')
    const user = await vcApi.getUserById(id)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get user's servers
    const store = await vcApi.loadStore()
    const userServers = store.servers.filter((s: any) => s.members[id])
    const userChannels = userServers.flatMap((s: any) => s.channels)

    return NextResponse.json({
      user,
      stats: {
        serversCount: userServers.length,
        channelsCount: userChannels.length,
        friendsCount: user.friends.length,
        blockedCount: user.blockedUsers.length,
      },
      servers: userServers.map((s: any) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        memberCount: Object.keys(s.members).length,
      })),
    })
  } catch (error) {
    console.error('[API] User detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}