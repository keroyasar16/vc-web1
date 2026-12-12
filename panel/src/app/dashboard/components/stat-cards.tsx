'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Users, Server, MessageSquare, Shield, Activity, HardDrive } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber, formatBytes } from '@/lib/utils'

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

// Need SkeletonCard
import { SkeletonCard } from '@/components/ui/skeleton'

export function StatCards() {
  // In a real app, this would fetch from API
  // For now, using mock data with loading states
  const [stats, setStats] = React.useState<{
    totalUsers: { value: number; change: number }
    totalServers: { value: number; change: number }
    onlineUsers: { value: number; change: number }
    messages24h: { value: number; change: number }
    activeBans: { value: number; change: number }
    pendingReports: { value: number; change: number }
    storageUsed: { value: number; change: number }
    uptime: { value: number }
  } | null>(null)

  React.useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setStats({
        totalUsers: { value: 12458, change: 12.5 },
        totalServers: { value: 3421, change: 8.2 },
        onlineUsers: { value: 892, change: -3.1 },
        messages24h: { value: 45672, change: 23.7 },
        activeBans: { value: 156, change: -12.3 },
        pendingReports: { value: 23, change: 45.2 },
        storageUsed: { value: 2.4 * 1024 * 1024 * 1024, change: 5.1 },
        uptime: { value: 99.97 },
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  if (!stats) {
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

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Toplam Kullanıcı"
        value={formatNumber(stats.totalUsers.value)}
        change={stats.totalUsers.change}
        changeLabel="son 30 günden bu yana"
        icon={<Users className="h-6 w-6" />}
        iconColor="bg-primary/10 text-primary"
        trend={stats.totalUsers.change >= 0 ? 'up' : 'down'}
      />
      <StatCard
        title="Toplam Sunucu"
        value={formatNumber(stats.totalServers.value)}
        change={stats.totalServers.change}
        changeLabel="son 30 günden bu yana"
        icon={<Server className="h-6 w-6" />}
        iconColor="bg-blue-500/10 text-blue-500"
        trend={stats.totalServers.change >= 0 ? 'up' : 'down'}
      />
      <StatCard
        title="Çevrimiçi Kullanıcı"
        value={formatNumber(stats.onlineUsers.value)}
        change={stats.onlineUsers.change}
        changeLabel="son 1 saatten bu yana"
        icon={<Activity className="h-6 w-6" />}
        iconColor="bg-green-500/10 text-green-500"
        trend={stats.onlineUsers.change >= 0 ? 'up' : 'down'}
      />
      <StatCard
        title="Mesaj (24s)"
        value={formatNumber(stats.messages24h.value)}
        change={stats.messages24h.change}
        changeLabel="önceki güne göre"
        icon={<MessageSquare className="h-6 w-6" />}
        iconColor="bg-purple-500/10 text-purple-500"
        trend={stats.messages24h.change >= 0 ? 'up' : 'down'}
      />
      <StatCard
        title="Aktif Banlar"
        value={formatNumber(stats.activeBans.value)}
        change={stats.activeBans.change}
        changeLabel="son 7 günden bu yana"
        icon={<Shield className="h-6 w-6" />}
        iconColor="bg-red-500/10 text-red-500"
        trend={stats.activeBans.change >= 0 ? 'down' : 'up'}
      />
      <StatCard
        title="Bekleyen Raporlar"
        value={formatNumber(stats.pendingReports.value)}
        change={stats.pendingReports.change}
        changeLabel="son 24 saatten bu yana"
        icon={<Shield className="h-6 w-6" />}
        iconColor="bg-yellow-500/10 text-yellow-500"
        trend={stats.pendingReports.change >= 0 ? 'down' : 'up'}
      />
      <StatCard
        title="Depolama Kullanımı"
        value={formatBytes(stats.storageUsed.value)}
        change={stats.storageUsed.change}
        changeLabel="son 30 günden bu yana"
        icon={<HardDrive className="h-6 w-6" />}
        iconColor="bg-orange-500/10 text-orange-500"
        trend={stats.storageUsed.change >= 0 ? 'down' : 'up'}
      />
      <StatCard
        title="Uptime"
        value={`${stats.uptime.value}%`}
        icon={<Activity className="h-6 w-6" />}
        iconColor="bg-emerald-500/10 text-emerald-500"
        trend="neutral"
      />
    </div>
  )
}