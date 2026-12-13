'use client'

import * as React from 'react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarGroup } from '@/components/ui/avatar'
import { Skeleton, SkeletonCard, SkeletonText } from '@/components/ui/skeleton'
import { formatRelativeTime, getBadgeVariant, cn } from '@/lib/utils'
import {
  UserPlus,
  Server,
  MessageSquare,
  Shield,
  Ban,
  Flag,
  AlertTriangle,
} from 'lucide-react'

interface ActivityItem {
  id: string
  type: 'user_join' | 'server_create' | 'message' | 'ban' | 'report' | 'appeal' | 'announcement'
  title: string
  description: string
  timestamp: string
  user?: { name: string; avatar?: string }
  server?: { name: string; id: string }
  severity?: 'info' | 'warning' | 'danger'
}

const activityIcons = {
  user_join: { icon: UserPlus, color: 'text-green-500', bg: 'bg-green-500/10' },
  server_create: { icon: Server, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  message: { icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ban: { icon: Ban, color: 'text-red-500', bg: 'bg-red-500/10' },
  report: { icon: Flag, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  appeal: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  announcement: { icon: Shield, color: 'text-blue-500', bg: 'bg-blue-500/10' },
}

const activityLabels = {
  user_join: 'Yeni Kullanıcı',
  server_create: 'Yeni Sunucu',
  message: 'Mesaj',
  ban: 'Ban',
  report: 'Rapor',
  appeal: 'İtiraz',
  announcement: 'Duyuru',
}

export function RecentActivity() {
  const [activities, setActivities] = React.useState<ActivityItem[] | null>(null)

  React.useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setActivities([
        {
          id: '1',
          type: 'report',
          title: 'Yeni rapor oluşturuldu',
          description: 'Kullanıcı "ToxicUser123" sunucu "Gaming Hub"de spam yapıyor',
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          user: { name: 'ModeratorBot' },
          server: { name: 'Gaming Hub', id: 'srv_123' },
          severity: 'warning',
        },
        {
          id: '2',
          type: 'user_join',
          title: 'Yeni kullanıcı kayıt oldu',
          description: 'ProGamer2024 kullanıcı adıyla kayıt oldu',
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          user: { name: 'ProGamer2024', avatar: undefined },
          severity: 'info',
        },
        {
          id: '3',
          type: 'ban',
          title: 'Kullanıcı banlandı',
          description: 'SpamBot#9999 küfür ve spam nedeniyle 7 günlüğüne banlandı',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          user: { name: 'AdminUser' },
          server: { name: 'Community Server', id: 'srv_456' },
          severity: 'danger',
        },
        {
          id: '4',
          type: 'server_create',
          title: 'Yeni sunucu oluşturuldu',
          description: '"Dev Talk" adlı yeni bir sunucu oluşturuldu',
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          user: { name: 'DevUser' },
          server: { name: 'Dev Talk', id: 'srv_789' },
          severity: 'info',
        },
        {
          id: '5',
          type: 'appeal',
          title: 'Ban itirazı gönderildi',
          description: 'BannedUser#1234 banı için itiraz gönderdi',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          user: { name: 'BannedUser#1234' },
          server: { name: 'Gaming Hub', id: 'srv_123' },
          severity: 'warning',
        },
        {
          id: '6',
          type: 'announcement',
          title: 'Genel duyuru yayınlandı',
          description: 'Sunucu bakımı için 02:00-04:00 arası kesinti planlandı',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          user: { name: 'System' },
          severity: 'info',
        },
      ])
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  if (!activities) {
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
                  <SkeletonText lines={1} />
                  <SkeletonText lines={1} />
                </div>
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
          Son Aktiviteler
          <span className="text-sm font-normal text-muted-foreground">Canlı</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map(activity => {
            const iconInfo = activityIcons[activity.type]
            const Icon = iconInfo.icon
            const severityColors = {
              info: 'text-blue-600 dark:text-blue-400',
              warning: 'text-yellow-600 dark:text-yellow-400',
              danger: 'text-red-600 dark:text-red-400',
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
                    <Badge variant={getBadgeVariant(activityLabels[activity.type])}>
                      {activityLabels[activity.type]}
                    </Badge>
                    {activity.server && (
                      <Link
                        href={`/dashboard/servers/${activity.server.id}`}
                        className="text-xs text-primary hover:underline"
                      >
                        #{activity.server.name}
                      </Link>
                    )}
                    {activity.user && (
                      <span className="text-xs text-muted-foreground">
                        @{activity.user.name}
                      </span>
                    )}
                    {activity.severity && (
                      <Badge variant={activity.severity === 'danger' ? 'destructive' : activity.severity === 'warning' ? 'warning' : 'info'}>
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