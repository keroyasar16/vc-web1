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
    const page = parseInt(searchParams.get('page') || '0')
    const pageSize = parseInt(searchParams.get('pageSize') || '50')

    const { vcApi } = await import('@/lib/vc-api')
    const bans = await vcApi.getBans(serverId)

    // Enrich with user info
    const store = await vcApi.loadStore()
    const enrichedBans = bans.map((ban: any) => {
      const user = store.users.find((u: any) => u.id === ban.userId)
      const moderator = store.users.find((u: any) => u.id === ban.moderatorId)
      const server = serverId ? store.servers.find((s: any) => s.id === serverId) : (ban.serverId ? store.servers.find((s: any) => s.id === ban.serverId) : null)
      return {
        ...ban,
        user: user ? { id: user.id, username: user.username, displayName: user.displayName, avatar: user.avatar } : null,
        moderator: moderator ? { id: moderator.id, username: moderator.username, displayName: moderator.displayName } : null,
        server: server ? { id: server.id, name: server.name, icon: server.icon } : null,
        isExpired: ban.expiresAt ? new Date(ban.expiresAt).getTime() < Date.now() : false,
      }
    })

    const total = enrichedBans.length
    const start = page * pageSize
    return NextResponse.json({
      bans: enrichedBans.slice(start, start + pageSize),
      total,
      page,
      pageSize,
    })
  } catch (error) {
    console.error('[API] Bans error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { userId, serverId, reason, expiresAt } = body

    if (!userId || !reason) {
      return NextResponse.json({ error: 'userId and reason are required' }, { status: 400 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const result = await vcApi.banUser(userId, serverId || undefined, session.user.id, reason, expiresAt)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ ban: result.ban })
  } catch (error) {
    console.error('[API] Create ban error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const banId = searchParams.get('banId')

    if (!banId) {
      return NextResponse.json({ error: 'banId is required' }, { status: 400 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const result = await vcApi.unbanUser(banId, session.user.id)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API] Delete ban error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}