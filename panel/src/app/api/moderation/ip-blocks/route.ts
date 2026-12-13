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
    const blocks = await vcApi.getIpBlocks()

    // Enrich with moderator info
    const store = await vcApi.loadStore()
    const enrichedBlocks = blocks.map((block: any) => {
      const moderator = store.users.find((u: any) => u.id === block.moderatorId)
      return {
        ...block,
        moderator: moderator ? { id: moderator.id, username: moderator.username, displayName: moderator.displayName } : null,
        isExpired: block.expiresAt ? new Date(block.expiresAt).getTime() < Date.now() : false,
      }
    })

    return NextResponse.json({ blocks: enrichedBlocks })
  } catch (error) {
    console.error('[API] IP blocks error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}