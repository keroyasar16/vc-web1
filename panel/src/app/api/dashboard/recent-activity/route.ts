export const dynamic = 'force-dynamic'

import { getAuthSession } from '@/lib/auth'
import { vcApi } from '@/lib/vc-api'
import { NextResponse } from 'next/server'
import { VCStore } from '@/types'

interface ControlData {
  bans: any[]
  reports: any[]
  appeals: any[]
  announcements: any[]
  emergency: {
    registration: boolean
    serverCreation: boolean
  }
  ipEvents: any[]
  ipBlocks: any[]
}

export async function GET(request: Request) {
  try {
    const session = await getAuthSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const store = await vcApi.loadStore() as VCStore
    const now = Date.now()
    const control: ControlData = store.control || {
      bans: [],
      reports: [],
      appeals: [],
      announcements: [],
      emergency: { registration: false, serverCreation: false },
      ipEvents: [],
      ipBlocks: [],
    }

    // Build recent activity from multiple sources
    const activities: any[] = []

    // Recent user registrations (last 24h)
    const dayMs = 24 * 60 * 60 * 1000
    const recentUsers = store.users
      .filter((u: any) => u.createdAt && now - new Date(u.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((u: any) => ({
        id: `user-${u.id}`,
        type: 'user_registered',
        title: 'Yeni kullanıcı kaydı',
        description: `${u.username} (#${u.id}) katıldı`,
        timestamp: u.createdAt || new Date().toISOString(),
        userId: u.id,
        userName: u.username,
        severity: 'info',
      }))

    // Recent bans
    const recentBans = (control.bans || [])
      .filter((b: any) => b.createdAt && now - new Date(b.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((b: any) => {
        const targetUser = store.users.find((u: any) => u.id === b.userId)
        return {
          id: `ban-${b.id}`,
          type: 'user_banned',
          title: 'Kullanıcı yasaklandı',
          description: `${targetUser?.username || `User #${b.userId}`} yasaklandı: ${b.reason}`,
          timestamp: b.createdAt || new Date().toISOString(),
          userId: b.userId,
          userName: targetUser?.username,
          severity: 'error',
        }
      })

    // Recent reports
    const recentReports = (control.reports || [])
      .filter((r: any) => r.createdAt && now - new Date(r.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((r: any) => {
        const reporter = store.users.find((u: any) => u.id === r.reporterId)
        const reported = store.users.find((u: any) => u.id === r.reportedUserId)
        return {
          id: `report-${r.id}`,
          type: 'report_created',
          title: 'Yeni rapor',
          description: `${reporter?.username || `User #${r.reporterId}`} kullanıcıyı rapor etti: ${reported?.username || `User #${r.reportedUserId}`}`,
          timestamp: r.createdAt || new Date().toISOString(),
          userId: r.reporterId,
          userName: reporter?.username,
          severity: 'warning',
        }
      })

    // Recent appeals
    const recentAppeals = (control.appeals || [])
      .filter((a: any) => a.createdAt && now - new Date(a.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((a: any) => {
        const user = store.users.find((u: any) => u.id === a.userId)
        return {
          id: `appeal-${a.id}`,
          type: 'appeal_submitted',
          title: 'Yeni itiraz',
          description: `${user?.username || `User #${a.userId}`} itiraz etti: ${a.reason}`,
          timestamp: a.createdAt || new Date().toISOString(),
          userId: a.userId,
          userName: user?.username,
          severity: 'info',
        }
      })

    // Recent server creations
    const recentServers = store.servers
      .filter((s: any) => s.createdAt && now - new Date(s.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((s: any) => {
        const owner = store.users.find((u: any) => u.id === s.ownerId)
        return {
          id: `server-${s.id}`,
          type: 'server_created',
          title: 'Yeni sunucu oluşturuldu',
          description: `${owner?.username || `User #${s.ownerId}`} "${s.name}" sunucusunu oluşturdu`,
          timestamp: s.createdAt || new Date().toISOString(),
          userId: s.ownerId,
          userName: owner?.username,
          severity: 'success',
        }
      })

    // Recent announcements
    const recentAnnouncements = (control.announcements || [])
      .filter((a: any) => a.createdAt && now - new Date(a.createdAt).getTime() < dayMs)
      .slice(-10)
      .map((a: any) => {
        const author = store.users.find((u: any) => u.id === a.authorId)
        return {
          id: `announcement-${a.id}`,
          type: 'announcement_created',
          title: 'Yeni duyuru',
          description: `${author?.username || `User #${a.authorId}`}: ${a.title}`,
          timestamp: a.createdAt || new Date().toISOString(),
          userId: a.authorId,
          userName: author?.username,
          severity: 'info',
        }
      })

    // Combine and sort all activities
    activities.push(...recentUsers, ...recentBans, ...recentReports, ...recentAppeals, ...recentServers, ...recentAnnouncements)
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    // Apply pagination
    const total = activities.length
    const paginated = activities.slice(offset, offset + limit)

    return NextResponse.json({
      activities: paginated,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('[API] Recent activity error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}