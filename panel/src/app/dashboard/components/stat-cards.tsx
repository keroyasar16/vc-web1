'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Users, Server, MessageSquare, Shield, Activity, HardDrive } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber, formatBytes } from '@/lib/utils'
import { SkeletonCard } from '@/components/ui/skeleton'

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  iconColor: string
  trend?: 'up' | 'down' | 'neutral'
  loading?: boolean
}

function StatCard({ title, value, change, changeLabel, icon, iconColor, trend = 'neutral', loading }: StatCardProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <SkeletonCard />
        </CardContent>
      </Card>
    )
  }

  const trendColors = {
    up: 'text-green-600 dark:text-green-400',
    down: 'text-red-600 dark:text-red-400',
    neutral: 'text-muted-foreground',
  }

  const trendIcons = {
    up: <TrendingUp className="h-4 w-4" />,
    down: <TrendingDown className="h-4 w-4" />,
    neutral: <span className="h-4 w-4" />,
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
            <p className="text-3xl font-bold tracking-tight mt-1">{value}</p>
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-2">
                <span className={cn('text-sm font-medium', trendColors[trend])}>
                  {trendIcons[trend]}
                  {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                </span>
                <span className="text-sm text-muted-foreground">{changeLabel || 'önceki dönemden'}</span>
              </div>
            )}
          </div>
          <div className={cn('p-3 rounded-xl', iconColor)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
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

export function StatCards() {
  const [stats, setStats] = React.useState<DashboardStats | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let mounted = true
    async function fetchStats() {
      try {
        setLoading(true)
        const res = await fetch('/api/dashboard/stats', { credentials: 'include' })
        if (!res.ok) throw new Error('Failed to fetch stats')
        const data = await res.json()
        if (mounted) setStats(data)
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Error')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchStats()
    return () => { mounted = false }
  }, [])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <SkeletonCard />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-full text-center text-muted-foreground py-8">
          İstatistikler yüklenemedi
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Toplam Kullanıcı"
        value={formatNumber(stats.totalUsers)}
        change={stats.newUsersLast24h ? ((stats.newUsersLast24h / Math.max(stats.totalUsers - stats.newUsersLast24h, 1)) * 100) : 0}
        changeLabel="son 24 saatteki yeni kullanıcılar"
        icon={<Users className="h-6 w-6" />}
        iconColor="bg-primary/10 text-primary"
        trend={stats.newUsersLast24h > 0 ? 'up' : 'neutral'}
      />
      <StatCard
        title="Toplam Sunucu"
        value={formatNumber(stats.totalServers)}
        change={stats.newServersLast24h ? ((stats.newServersLast24h / Math.max(stats.totalServers - stats.newServersLast24h, 1)) * 100) : 0}
        changeLabel="son 24 saatteki yeni sunucular"
        icon={<Server className="h-6 w-6" />}
        iconColor="bg-blue-500/10 text-blue-500"
        trend={stats.newServersLast24h > 0 ? 'up' : 'neutral'}
      />
      <StatCard
        title="Çevrimiçi Kullanıcı"
        value={formatNumber(stats.onlineUsers)}
        changeLabel="şu an aktif"
        icon={<Activity className="h-6 w-6" />}
        iconColor="bg-green-500/10 text-green-500"
        trend="up"
      />
      <StatCard
        title="Mesaj (24s)"
        value={formatNumber(stats.messagesLast24h)}
        changeLabel="son 24 saatteki mesajlar"
        icon={<MessageSquare className="h-6 w-6" />}
        iconColor="bg-purple-500/10 text-purple-500"
        trend="up"
      />
      <StatCard
        title="Aktif Banlar"
        value={formatNumber(stats.bansActive)}
        changeLabel="şu an aktif banlar"
        icon={<Shield className="h-6 w-6" />}
        iconColor="bg-red-500/10 text-red-500"
        trend={stats.bansActive > 0 ? 'down' : 'neutral'}
      />
      <StatCard
        title="Bekleyen Raporlar"
        value={formatNumber(stats.reportsPending)}
        changeLabel="incelenmesi gereken"
        icon={<Shield className="h-6 w-6" />}
        iconColor="bg-yellow-500/10 text-yellow-500"
        trend={stats.reportsPending > 0 ? 'down' : 'neutral'}
      />
      <StatCard
        title="Depolama Kullanımı"
        value={formatBytes(stats.storageUsed)}
        changeLabel="toplam veri boyutu"
        icon={<HardDrive className="h-6 w-6" />}
        iconColor="bg-orange-500/10 text-orange-500"
        trend="neutral"
      />
      <StatCard
        title="Uptime"
        value={`${Math.min(stats.uptime / 86400, 99.99).toFixed(2)}%`}
        changeLabel={`${Math.floor(stats.uptime / 3600)} saat ${Math.floor((stats.uptime % 3600) / 60)} dk`}
        icon={<Activity className="h-6 w-6" />}
        iconColor="bg-emerald-500/10 text-emerald-500"
        trend="neutral"
      />
    </div>
  )
}
