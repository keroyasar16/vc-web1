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

const mockStats: StatData[] = [
  {
    label: 'Toplam Kullanıcı',
    value: '12,458',
    change: 12.5,
    changeLabel: 'son 30 günden bu yana',
    icon: <Users className="h-6 w-6" />,
    iconColor: 'bg-primary/10 text-primary',
    trend: 'up',
  },
  {
    label: 'Aktif Kullanıcı (24s)',
    value: '3,241',
    change: -2.1,
    changeLabel: 'önceki güne göre',
    icon: <Activity className="h-6 w-6" />,
    iconColor: 'bg-green-500/10 text-green-500',
    trend: 'down',
  },
  {
    label: 'Yeni Kayıt (24s)',
    value: '87',
    change: 15.3,
    changeLabel: 'önceki güne göre',
    icon: <UserPlus className="h-6 w-6" />,
    iconColor: 'bg-blue-500/10 text-blue-500',
    trend: 'up',
  },
  {
    label: 'Toplam Sunucu',
    value: '3,421',
    change: 8.2,
    changeLabel: 'son 30 günden bu yana',
    icon: <Server className="h-6 w-6" />,
    iconColor: 'bg-purple-500/10 text-purple-500',
    trend: 'up',
  },
  {
    label: 'Aktif Sunucu (24s)',
    value: '1,892',
    change: 3.7,
    changeLabel: 'önceki güne göre',
    icon: <Server className="h-6 w-6" />,
    iconColor: 'bg-emerald-500/10 text-emerald-500',
    trend: 'up',
  },
  {
    label: 'Mesaj (24s)',
    value: '45,672',
    change: 23.7,
    changeLabel: 'önceki güne göre',
    icon: <MessageSquare className="h-6 w-6" />,
    iconColor: 'bg-orange-500/10 text-orange-500',
    trend: 'up',
  },
  {
    label: 'Ses Bağlantısı (şimdi)',
    value: '1,247',
    change: -5.2,
    changeLabel: '1 saat öncesine göre',
    icon: <Activity className="h-6 w-6" />,
    iconColor: 'bg-cyan-500/10 text-cyan-500',
    trend: 'down',
  },
  {
    label: 'Depolama Kullanımı',
    value: '2.4 GB',
    change: 5.1,
    changeLabel: 'son 30 günden bu yana',
    icon: <HardDrive className="h-6 w-6" />,
    iconColor: 'bg-gray-500/10 text-gray-500',
    trend: 'up',
  },
  {
    label: 'Aktif Banlar',
    value: '156',
    change: -12.3,
    changeLabel: 'son 7 günden bu yana',
    icon: <Shield className="h-6 w-6" />,
    iconColor: 'bg-red-500/10 text-red-500',
    trend: 'up',
  },
  {
    label: 'Bekleyen Raporlar',
    value: '23',
    change: 45.2,
    changeLabel: 'son 24 saatten bu yana',
    icon: <Flag className="h-6 w-6" />,
    iconColor: 'bg-yellow-500/10 text-yellow-500',
    trend: 'down',
  },
  {
    label: 'Bekleyen İtirazlar',
    value: '7',
    change: -30.0,
    changeLabel: 'son 7 günden bu yana',
    icon: <AlertTriangle className="h-6 w-6" />,
    iconColor: 'bg-orange-500/10 text-orange-500',
    trend: 'up',
  },
]

export function AnalyticsStats() {
  const [stats, setStats] = React.useState<StatData[] | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setStats(mockStats)
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  if (!stats) {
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

// Need UserPlus icon
import { UserPlus } from 'lucide-react'