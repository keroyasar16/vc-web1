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
    const appeals = await vcApi.getAppeals(status)

    // Enrich with user info
    const store = await vcApi.loadStore()
    const enrichedAppeals = appeals.map((appeal: any) => {
      const ban = store.control?.bans.find((b: any) => b.id === appeal.banId)
      const user = store.users.find((u: any) => u.id === appeal.userId)
      const moderator = appeal.moderatorId ? store.users.find((u: any) => u.id === appeal.moderatorId) : null
      return {
        ...appeal,
        ban: ban ? { id: ban.id, reason: ban.reason, serverId: ban.serverId } : null,
        user: user ? { id: user.id, username: user.username, displayName: user.displayName, avatar: user.avatar } : null,
        moderator: moderator ? { id: moderator.id, username: moderator.username, displayName: moderator.displayName } : null,
      }
    })

    const total = enrichedAppeals.length
    const start = page * pageSize
    return NextResponse.json({
      appeals: enrichedAppeals.slice(start, start + pageSize),
      total,
      page,
      pageSize,
    })
  } catch (error) {
    console.error('[API] Appeals error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}