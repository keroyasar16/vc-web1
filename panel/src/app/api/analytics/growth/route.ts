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
    const days = parseInt(searchParams.get('days') || '30')
    const type = searchParams.get('type') || 'users' // users, servers, messages

    let data
    switch (type) {
      case 'servers':
        data = await vcApi.getServerGrowthData(days)
        break
      case 'messages':
        data = await vcApi.getMessageActivityData(days)
        break
      case 'users':
      default:
        data = await vcApi.getUserGrowthData(days)
        break
    }

    return NextResponse.json({ data, type, days })
  } catch (error) {
    console.error('[API] Growth analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}