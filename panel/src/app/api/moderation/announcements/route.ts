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

    const { vcApi } = await import('@/lib/vc-api')
    const announcements = await vcApi.getAnnouncements()

    // Enrich with author info
    const store = await vcApi.loadStore()
    const enrichedAnnouncements = announcements.map((ann: any) => {
      const author = store.users.find((u: any) => u.id === ann.authorId)
      return {
        ...ann,
        author: author ? { id: author.id, username: author.username, displayName: author.displayName, avatar: author.avatar } : null,
      }
    })

    return NextResponse.json({ announcements: enrichedAnnouncements })
  } catch (error) {
    console.error('[API] Announcements error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}