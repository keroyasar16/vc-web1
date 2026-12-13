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
    const server = await vcApi.getServerById(id)

    if (!server) {
      return NextResponse.json({ error: 'Server not found' }, { status: 404 })
    }

    const members = await vcApi.getServerMembers(id)
    const channels = await vcApi.getServerChannels(id)
    const roles = await vcApi.getServerRoles(id)

    return NextResponse.json({
      server,
      members: members.map(m => ({
        user: { id: m.id, username: m.username, displayName: m.displayName, avatar: m.avatar },
        ...m.member,
      })),
      channels,
      roles,
      stats: {
        memberCount: Object.keys(server.members).length,
        channelCount: channels.length,
        roleCount: roles.length,
        textChannels: channels.filter(c => c.type === 'text').length,
        voiceChannels: channels.filter(c => c.type === 'voice').length,
        categories: channels.filter(c => c.type === 'category').length,
      },
    })
  } catch (error) {
    console.error('[API] Server detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}