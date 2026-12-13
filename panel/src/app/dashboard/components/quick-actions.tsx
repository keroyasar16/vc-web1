'use client'

import * as React from 'react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  Users,
  Server,
  Shield,
  BarChart3,
  Settings,
  Plus,
  Search,
  Flag,
  Ban,
  Megaphone,
} from 'lucide-react'

interface QuickAction {
  label: string
  description: string
  icon: React.ReactNode
  href: string
  variant?: 'primary' | 'outline' | 'ghost'
  color: string
  badge?: string
}

interface QuickActionCounts {
  pendingReports: number
  pendingAppeals: number
  activeBans: number
  totalUsers: number
  totalServers: number
}

export function QuickActions() {
  const [counts, setCounts] = React.useState<QuickActionCounts | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true

    async function fetchCounts() {
      try {
        const [reportsRes, bansRes, appealsRes, usersRes, serversRes] = await Promise.all([
          fetch('/api/moderation/reports?limit=1', { credentials: 'include' }),
          fetch('/api/moderation/bans?limit=1', { credentials: 'include' }),
          fetch('/api/moderation/appeals?limit=1', { credentials: 'include' }),
          fetch('/api/users?limit=1', { credentials: 'include' }),
          fetch('/api/servers?limit=1', { credentials: 'include' }),
        ])

        const [reports, bans, appeals, users, servers] = await Promise.all([
          reportsRes.json(),
          bansRes.json(),
          appealsRes.json(),
          usersRes.json(),
          serversRes.json(),
        ])

        if (mounted) {
          setCounts({
            pendingReports: reports.total || 0,
            pendingAppeals: appeals.total || 0,
            activeBans: bans.total || 0,
            totalUsers: users.total || 0,
            totalServers: servers.total || 0,
          })
          setLoading(false)
        }
      } catch (err) {
        console.error('Failed to fetch quick action counts:', err)
        if (mounted) {
          setLoading(false)
        }
      }
    }

    fetchCounts()
    const interval = setInterval(fetchCounts, 120000) // Refresh every 2 minutes

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  const getBadgeText = (count: number | undefined) => {
    if (!count || count === 0) return undefined
    return `${count} bekliyor`
  }

  const actions: QuickAction[] = [
    {
      label: 'Kullanıcıları Yönet',
      description: `${counts?.totalUsers?.toLocaleString('tr-TR') || '—'} toplam kullanıcı`,
      icon: <Users className="h-5 w-5" />,
      href: '/dashboard/users',
      variant: 'primary',
      color: 'bg-primary/10 text-primary',
      badge: 'En çok kullanılan',
    },
    {
      label: 'Sunucu Oluştur',
      description: `${counts?.totalServers?.toLocaleString('tr-TR') || '—'} toplam sunucu`,
      icon: <Plus className="h-5 w-5" />,
      href: '/dashboard/servers/new',
      variant: 'outline',
      color: 'bg-blue-500/10 text-blue-500',
    },
    {
      label: 'Raporları İncele',
      description: 'Bekleyen raporları ve moderasyon kuyruğunu görüntüleyin',
      icon: <Flag className="h-5 w-5" />,
      href: '/dashboard/moderation/reports',
      variant: 'outline',
      color: 'bg-yellow-500/10 text-yellow-500',
      badge: getBadgeText(counts?.pendingReports),
    },
    {
      label: 'Ban Yönetimi',
      description: `${counts?.activeBans?.toLocaleString('tr-TR') || '—'} aktif ban`,
      icon: <Ban className="h-5 w-5" />,
      href: '/dashboard/moderation/bans',
      variant: 'outline',
      color: 'bg-red-500/10 text-red-500',
      badge: counts?.activeBans && counts.activeBans > 0 ? `${counts.activeBans} aktif` : undefined,
    },
    {
      label: 'Genel Duyuru Yap',
      description: 'Tüm kullanıcılara duyuru gönderin',
      icon: <Megaphone className="h-5 w-5" />,
      href: '/dashboard/moderation/announcements/new',
      variant: 'ghost',
      color: 'bg-purple-500/10 text-purple-500',
    },
    {
      label: 'Analitik Görüntüle',
      description: 'Detaylı istatistikleri ve grafikleri inceleyin',
      icon: <BarChart3 className="h-5 w-5" />,
      href: '/dashboard/analytics',
      variant: 'ghost',
      color: 'bg-emerald-500/10 text-emerald-500',
    },
  ]

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Hızlı İşlemler
            <span className="text-sm font-normal text-muted-foreground">Sık kullanılan</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex flex-col p-4 rounded-xl border animate-pulse">
                <div className="flex items-center justify-between mb-3">
                  <Skeleton variant="circular" width={32} height={32} />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-4 w-3/4 mb-1" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-8 w-full mt-3" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Hızlı İşlemler
          <span className="text-sm font-normal text-muted-foreground">Sık kullanılan</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((action, index) => (
            <Link
              key={action.label}
              href={action.href}
              className={cn(
                'group flex flex-col p-4 rounded-xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5',
                'hover:border-primary/20'
              )}
            >
              <div className={cn('flex items-center justify-between mb-3', action.color)}>
                <span>{action.icon}</span>
                {action.badge && (
                  <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    {action.badge}
                  </span>
                )}
              </div>
              <h3 className="font-medium text-sm mb-1 group-hover:text-primary transition-colors">
                {action.label}
              </h3>
              <p className="text-xs text-muted-foreground flex-1">{action.description}</p>
              <Button
                variant={action.variant || 'outline'}
                size="sm"
                className="mt-3 w-full justify-center group-hover:bg-primary/5"
                onClick={() => {}}
              >
                <span>Git</span>
                <svg className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}