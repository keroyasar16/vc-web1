import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const announcements = await vcApi.getAnnouncements()

    // Enrich with author info
    const store = await (await import('@/lib/vc-api')).loadStore()
    const enrichedAnnouncements = announcements.map(ann => {
      const author = store.users.find(u => u.id === ann.authorId)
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