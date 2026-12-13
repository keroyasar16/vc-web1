'use client'

import * as React from 'react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatRelativeTime, getBadgeVariant, cn } from '@/lib/utils'
import {
  UserPlus,
  Server,
  MessageSquare,
  Shield,
  Ban,
  Flag,
  AlertTriangle,
  Gavel,
  Megaphone,
} from 'lucide-react'

interface ActivityItem {
  id: string
  type: 'user_registered' | 'server_created' | 'user_banned' | 'report_created' | 'appeal_submitted' | 'announcement_created'
  title: string
  description: string
  timestamp: string
  userId?: string
  userName?: string
  severity: 'info' | 'warning' | 'error' | 'success'
}

const activityIcons = {
  user_registered: { icon: UserPlus, color: 'text-green-500', bg: 'bg-green-500/10' },
  server_created: { icon: Server, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  user_banned: { icon: Ban, color: 'text-red-500', bg: 'bg-red-500/10' },
  report_created: { icon: Flag, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  appeal_submitted: { icon: Gavel, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  announcement_created: { icon: Megaphone, color: 'text-blue-500', bg: 'bg-blue-500/10' },
}

const activityLabels = {
  user_registered: 'Yeni Kullanıcı',
  server_created: 'Yeni Sunucu',
  user_banned: 'Yasaklama',
  report_created: 'Rapor',
  appeal_submitted: 'İtiraz',
  announcement_created: 'Duyuru',
}

export function RecentActivity() {
  const [activities, setActivities] = React.useState<ActivityItem[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let mounted = true

    async function fetchActivities() {
      try {
        const response = await fetch('/api/dashboard/recent-activity?limit=20', { credentials: 'include' })
        if (!response.ok) {
          throw new Error('Failed to fetch activities')
        }
        const result = await response.json()
        if (mounted) {
          setActivities(result.activities || [])
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unknown error')
          setLoading(false)
        }
      }
    }

    fetchActivities()
    const interval = setInterval(fetchActivities, 60000) // Refresh every minute

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Son Aktiviteler
            <span className="text-sm font-normal text-muted-foreground">Canlı</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start gap-4">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Son Aktiviteler
            <Badge variant="destructive">Hata</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Aktiviteler yüklenemedi: {error}</p>
        </CardContent>
      </Card>
    )
  }

  if (!activities || activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Son Aktiviteler
            <span className="text-sm font-normal text-muted-foreground">Canlı</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">Henüz aktivite yok</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Son Aktiviteler
          <span className="text-sm font-normal text-muted-foreground">Canlı</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map(activity => {
            const iconInfo = activityIcons[activity.type as keyof typeof activityIcons] || activityIcons.user_registered
            const Icon = iconInfo.icon
            const severityColors = {
              info: 'text-blue-600 dark:text-blue-400',
              warning: 'text-yellow-600 dark:text-yellow-400',
              error: 'text-red-600 dark:text-red-400',
              success: 'text-green-600 dark:text-green-400',
            }

            const severityBadgeVariant: Record<'info' | 'warning' | 'error' | 'success', 'info' | 'warning' | 'destructive' | 'success'> = {
              info: 'info',
              warning: 'warning',
              error: 'destructive',
              success: 'success',
            }

            return (
              <div
                key={activity.id}
                className="flex items-start gap-4 animate-in slide-up duration-200"
              >
                <div className={cn('flex-shrink-0 h-10 w-10 rounded-xl flex items-center justify-center', iconInfo.bg)}>
                  <Icon className={cn('h-5 w-5', iconInfo.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-sm">{activity.title}</p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate mt-0.5">{activity.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant={getBadgeVariant(activityLabels[activity.type as keyof typeof activityLabels] || 'info')}>
                      {activityLabels[activity.type as keyof typeof activityLabels] || 'Aktivite'}
                    </Badge>
                    {activity.userName && (
                      <span className="text-xs text-muted-foreground">
                        @{activity.userName}
                      </span>
                    )}
                    {activity.severity && (
                      <Badge variant={severityBadgeVariant[activity.severity as keyof typeof severityBadgeVariant]}>
                        {activity.severity}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}