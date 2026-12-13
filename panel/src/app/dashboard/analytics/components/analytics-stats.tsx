'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SkeletonCard } from '@/components/ui/skeleton'
import { cn, formatNumber, formatBytes } from '@/lib/utils'
import {
  Users,
  Server,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Activity,
  HardDrive,
  Shield,
  Flag,
  AlertTriangle,
  UserPlus,
} from 'lucide-react'

interface StatData {
  label: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  iconColor: string
  trend?: 'up' | 'down' | 'neutral'
}

interface DashboardStats {
  totalUsers: number
  totalServers: number
  totalChannels: number
  onlineUsers: number
  activeVoiceConnections: number
  messagesLast24h: number
  newUsersLast24h: number
  newServersLast24h: number
  bansActive: number
  reportsPending: number
  appealsPending: number
  storageUsed: number
  uptime: number
}

export function AnalyticsStats() {
  const [stats, setStats] = React.useState<StatData[] | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchStats() {
      try {
        const [dashboardRes, bansRes, reportsRes, appealsRes] = await Promise.all([
          fetch('/api/dashboard/stats', { credentials: 'include' }),
          fetch('/api/moderation/bans?limit=1', { credentials: 'include' }),
          fetch('/api/moderation/reports?limit=1', { credentials: 'include' }),
          fetch('/api/moderation/appeals?limit=1', { credentials: 'include' }),
        ])

        const [dashboard, bans, reports, appeals] = await Promise.all([
          dashboardRes.json(),
          bansRes.json(),
          reportsRes.json(),
          appealsRes.json(),
        ])

        const d = dashboard as DashboardStats
        const bansTotal = bans.total || 0
        const reportsTotal = reports.total || 0
        const appealsTotal = appeals.total || 0

        const calculatedStats: StatData[] = [
          {
            label: 'Toplam Kullanıcı',
            value: formatNumber(d.totalUsers),
            change: d.totalUsers > 0 ? ((d.newUsersLast24h / Math.max(d.totalUsers - d.newUsersLast24h, 1)) * 100) : 0,
            changeLabel: 'son 24 saatteki yeni kullanıcılar',
            icon: <Users className="h-6 w-6" />,
            iconColor: 'bg-primary/10 text-primary',
            trend: d.newUsersLast24h > 0 ? 'up' : 'neutral',
          },
          {
            label: 'Çevrimiçi Kullanıcı',
            value: formatNumber(d.onlineUsers),
            changeLabel: 'şu an aktif',
            icon: <Activity className="h-6 w-6" />,
            iconColor: 'bg-green-500/10 text-green-500',
            trend: 'up',
          },
          {
            label: 'Yeni Kayıt (24s)',
            value: formatNumber(d.newUsersLast24h),
            changeLabel: 'son 24 saatte',
            icon: <UserPlus className="h-6 w-6" />,
            iconColor: 'bg-blue-500/10 text-blue-500',
            trend: d.newUsersLast24h > 0 ? 'up' : 'neutral',
          },
          {
            label: 'Toplam Sunucu',
            value: formatNumber(d.totalServers),
            change: d.totalServers > 0 ? ((d.newServersLast24h / Math.max(d.totalServers - d.newServersLast24h, 1)) * 100) : 0,
            changeLabel: 'son 24 saatteki yeni sunucular',
            icon: <Server className="h-6 w-6" />,
            iconColor: 'bg-purple-500/10 text-purple-500',
            trend: d.newServersLast24h > 0 ? 'up' : 'neutral',
          },
          {
            label: 'Mesaj (24s)',
            value: formatNumber(d.messagesLast24h),
            changeLabel: 'son 24 saatteki mesajlar',
            icon: <MessageSquare className="h-6 w-6" />,
            iconColor: 'bg-orange-500/10 text-orange-500',
            trend: 'up',
          },
          {
            label: 'Aktif Ses Bağlantısı',
            value: formatNumber(d.activeVoiceConnections),
            changeLabel: 'şu an',
            icon: <Activity className="h-6 w-6" />,
            iconColor: 'bg-cyan-500/10 text-cyan-500',
            trend: 'neutral',
          },
          {
            label: 'Depolama Kullanımı',
            value: formatBytes(d.storageUsed),
            changeLabel: 'toplam veri boyutu',
            icon: <HardDrive className="h-6 w-6" />,
            iconColor: 'bg-gray-500/10 text-gray-500',
            trend: 'neutral',
          },
          {
            label: 'Aktif Banlar',
            value: formatNumber(bansTotal),
            changeLabel: 'şu an aktif banlar',
            icon: <Shield className="h-6 w-6" />,
            iconColor: 'bg-red-500/10 text-red-500',
            trend: bansTotal > 0 ? 'down' : 'neutral',
          },
          {
            label: 'Bekleyen Raporlar',
            value: formatNumber(reportsTotal),
            changeLabel: 'incelenmesi gereken',
            icon: <Flag className="h-6 w-6" />,
            iconColor: 'bg-yellow-500/10 text-yellow-500',
            trend: reportsTotal > 0 ? 'down' : 'neutral',
          },
          {
            label: 'Bekleyen İtirazlar',
            value: formatNumber(appealsTotal),
            changeLabel: 'değerlendirmesi gereken',
            icon: <AlertTriangle className="h-6 w-6" />,
            iconColor: 'bg-orange-500/10 text-orange-500',
            trend: appealsTotal > 0 ? 'down' : 'neutral',
          },
        ]

        setStats(calculatedStats)
      } catch (err) {
        console.error('Failed to fetch analytics stats:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
    const interval = setInterval(fetchStats, 120000) // Refresh every 2 minutes
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[...Array(10)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <SkeletonCard />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="col-span-full text-center text-muted-foreground py-8">
          İstatistikler yüklenemedi
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground truncate">{stat.label}</p>
                <p className="text-2xl font-bold tracking-tight mt-1">{stat.value}</p>
                {stat.change !== undefined && (
                  <div className="flex items-center gap-1 mt-2">
                    <span className={cn(
                      'text-sm font-medium',
                      stat.trend === 'up' ? 'text-green-600 dark:text-green-400' :
                      stat.trend === 'down' ? 'text-red-600 dark:text-red-400' :
                      'text-muted-foreground'
                    )}>
                      {stat.trend === 'up' && <TrendingUp className="h-4 w-4 inline" />}
                      {stat.trend === 'down' && <TrendingDown className="h-4 w-4 inline" />}
                      {stat.change >= 0 ? '+' : ''}{stat.change.toFixed(1)}%
                    </span>
                    <span className="text-xs text-muted-foreground">{stat.changeLabel}</span>
                  </div>
                )}
              </div>
              <div className={cn('p-3 rounded-xl', stat.iconColor)}>
                {stat.icon}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}