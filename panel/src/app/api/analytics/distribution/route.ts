export const dynamic = 'force-dynamic'

import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { vcApi } = await import('@/lib/vc-api')
    const store = await vcApi.loadStore()

    // Server size distribution
    const serverSizes = store.servers.map((s: any) => Object.keys(s.members).length)
    const sizeDistribution = {
      '1-10': serverSizes.filter((s: any) => s <= 10).length,
      '11-50': serverSizes.filter((s: any) => s > 10 && s <= 50).length,
      '51-100': serverSizes.filter((s: any) => s > 50 && s <= 100).length,
      '101-500': serverSizes.filter((s: any) => s > 100 && s <= 500).length,
      '500+': serverSizes.filter((s: any) => s > 500).length,
    }

    // Channel type distribution
    const allChannels = store.servers.flatMap((s: any) => s.channels)
    const channelTypes = {
      text: allChannels.filter((c: any) => c.type === 'text').length,
      voice: allChannels.filter((c: any) => c.type === 'voice').length,
      category: allChannels.filter((c: any) => c.type === 'category').length,
    }

    // User registration per month (last 12 months)
    const now = Date.now()
    const monthMs = 30 * 24 * 60 * 60 * 1000
    const monthlyRegistrations = []
    for (let i = 11; i >= 0; i--) {
      const monthStart = now - i * monthMs
      const monthEnd = monthStart + monthMs
      const count = store.users.filter((u: any) => {
        const created = new Date(u.createdAt).getTime()
        return created >= monthStart && created < monthEnd
      }).length
      monthlyRegistrations.push({
        month: new Date(monthStart).toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' }),
        count,
      })
    }

    // Top servers by member count
    const topServers = store.servers
      .map((s: any) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        memberCount: Object.keys(s.members).length,
        channelCount: s.channels.length,
      }))
      .sort((a: any, b: any) => b.memberCount - a.memberCount)
      .slice(0, 10)

    // Role distribution
    const allRoles = store.servers.flatMap((s: any) => s.roles)
    const roleCounts: Record<string, number> = {}
    store.servers.forEach((server: any) => {
      Object.values(server.members).forEach((member: any) => {
        member.roles.forEach((roleId: any) => {
          const role = server.roles.find((r: any) => r.id === roleId)
          if (role) {
            roleCounts[role.name] = (roleCounts[role.name] || 0) + 1
          }
        })
      })
    })
    const topRoles = Object.entries(roleCounts)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]: any) => ({ name, count }))

    return NextResponse.json({
      serverSizeDistribution: sizeDistribution,
      channelTypes,
      monthlyRegistrations,
      topServers,
      topRoles,
    })
  } catch (error) {
    console.error('[API] Distribution analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}