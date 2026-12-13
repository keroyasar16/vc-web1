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

    const { servers, total } = await vcApi.getEnrichedServersPaginated(page, pageSize, search)

    return NextResponse.json({ servers, total, page, pageSize })
  } catch (error) {
    console.error('[API] Servers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}