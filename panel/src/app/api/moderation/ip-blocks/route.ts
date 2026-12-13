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

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { ip, reason, expiresAt } = body

    if (!ip || !reason) {
      return NextResponse.json({ error: 'ip and reason are required' }, { status: 400 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const result = await vcApi.blockIp(ip, session.user.id, reason, expiresAt)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API] Block IP error:', error)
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
    const ip = searchParams.get('ip')

    if (!ip) {
      return NextResponse.json({ error: 'ip is required' }, { status: 400 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const result = await vcApi.unblockIp(ip, session.user.id)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API] Unblock IP error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}