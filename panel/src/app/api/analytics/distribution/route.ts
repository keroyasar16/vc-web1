import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const store = await (await import('@/lib/vc-api')).loadStore()

    // Server size distribution
    const serverSizes = store.servers.map(s => Object.keys(s.members).length)
    const sizeDistribution = {
      '1-10': serverSizes.filter(s => s <= 10).length,
      '11-50': serverSizes.filter(s => s > 10 && s <= 50).length,
      '51-100': serverSizes.filter(s => s > 50 && s <= 100).length,
      '101-500': serverSizes.filter(s => s > 100 && s <= 500).length,
      '500+': serverSizes.filter(s => s > 500).length,
    }

    // Channel type distribution
    const allChannels = store.servers.flatMap(s => s.channels)
    const channelTypes = {
      text: allChannels.filter(c => c.type === 'text').length,
      voice: allChannels.filter(c => c.type === 'voice').length,
      category: allChannels.filter(c => c.type === 'category').length,
    }

    // User registration per month (last 12 months)
    const now = Date.now()
    const monthMs = 30 * 24 * 60 * 60 * 1000
    const monthlyRegistrations = []
    for (let i = 11; i >= 0; i--) {
      const monthStart = now - i * monthMs
      const monthEnd = monthStart + monthMs
      const count = store.users.filter(u => {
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
      .map(s => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        memberCount: Object.keys(s.members).length,
        channelCount: s.channels.length,
      }))
      .sort((a, b) => b.memberCount - a.memberCount)
      .slice(0, 10)

    // Role distribution
    const allRoles = store.servers.flatMap(s => s.roles)
    const roleCounts: Record<string, number> = {}
    store.servers.forEach(server => {
      Object.values(server.members).forEach(member => {
        member.roles.forEach(roleId => {
          const role = server.roles.find(r => r.id === roleId)
          if (role) {
            roleCounts[role.name] = (roleCounts[role.name] || 0) + 1
          }
        })
      })
    })
    const topRoles = Object.entries(roleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }))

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