'use client'

import * as React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { cn, formatBytes } from '@/lib/utils'
import {
  Server,
  Activity,
  Database,
  Cpu,
  MemoryStick,
  Network,
  CheckCircle,
  AlertCircle,
  XCircle,
} from 'lucide-react'

interface ServerMetric {
  label: string
  value: string
  icon: React.ReactNode
  iconColor: string
  status?: 'healthy' | 'warning' | 'critical'
  progress?: number
}

interface ServerStatusData {
  serverStatus: 'online' | 'offline'
  vcServerUrl: string
  uptime: number
  totalServers: number
  totalUsers: number
  onlineUsers: number
  activeSessions: number
  activeVoiceConnections: number
  messagesLast24h: number
  storageUsed: number
  memory: {
    rss: number
    heapUsed: number
    heapTotal: number
    external: number
  }
  cpu: {
    user: number
    system: number
  }
  timestamp: string
}

const statusIcons = {
  healthy: <CheckCircle className="h-4 w-4 text-green-500" />,
  warning: <AlertCircle className="h-4 w-4 text-yellow-500" />,
  critical: <XCircle className="h-4 w-4 text-red-500" />,
}

const statusLabels = {
  healthy: 'Sağlıklı',
  warning: 'Uyarı',
  critical: 'Kritik',
}

const statusBadgeVariants: Record<string, 'success' | 'warning' | 'destructive'> = {
  healthy: 'success',
  warning: 'warning',
  critical: 'destructive',
}

export function ServerStatus() {
  const [data, setData] = React.useState<ServerStatusData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let mounted = true

    async function fetchServerStatus() {
      try {
        const response = await fetch('/api/dashboard/server-status', { credentials: 'include' })
        if (!response.ok) {
          throw new Error('Failed to fetch server status')
        }
        const result = await response.json()
        if (mounted) {
          setData(result)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unknown error')
          setLoading(false)
        }
      }
    }

    fetchServerStatus()
    const interval = setInterval(fetchServerStatus, 30000) // Refresh every 30s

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
            Sunucu Durumu
            <Skeleton variant="circular" width={80} height={24} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton variant="rectangular" height={6} width="60%" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              Sunucu Durumu
              {statusIcons.critical}
            </div>
            <Badge variant="destructive">Hata</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Sunucu durumu yüklenemedi: {error}</p>
        </CardContent>
      </Card>
    )
  }

  // Calculate CPU and memory percentages
  const cpuPercent = Math.min(100, Math.round((data.cpu.user + data.cpu.system) / 1000000))
  const memPercent = Math.round((data.memory.heapUsed / data.memory.heapTotal) * 100)
  const storageUsedMB = data.storageUsed / (1024 * 1024)
  const storageTotalMB = 20 * 1024 // 20GB estimate
  const storagePercent = Math.round((storageUsedMB / storageTotalMB) * 100)

  const metrics: ServerMetric[] = [
    {
      label: 'VC Sunucusu',
      value: data.serverStatus === 'online' ? 'Çevrimiçi' : 'Çevrimdışı',
      icon: <Server className="h-5 w-5" />,
      iconColor: data.serverStatus === 'online' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500',
      status: data.serverStatus === 'online' ? 'healthy' : 'critical',
    },
    {
      label: 'Aktif Oturumlar',
      value: data.activeSessions.toLocaleString('tr-TR'),
      icon: <Activity className="h-5 w-5" />,
      iconColor: 'bg-blue-500/10 text-blue-500',
      status: 'healthy',
    },
    {
      label: 'CPU Kullanımı',
      value: `${cpuPercent}%`,
      icon: <Cpu className="h-5 w-5" />,
      iconColor: cpuPercent > 80 ? 'bg-red-500/10 text-red-500' : cpuPercent > 50 ? 'bg-orange-500/10 text-orange-500' : 'bg-green-500/10 text-green-500',
      progress: cpuPercent,
      status: cpuPercent > 80 ? 'critical' : cpuPercent > 50 ? 'warning' : 'healthy',
    },
    {
      label: 'RAM Kullanımı',
      value: `${formatBytes(data.memory.heapUsed)} / ${formatBytes(data.memory.heapTotal)}`,
      icon: <MemoryStick className="h-5 w-5" />,
      iconColor: memPercent > 85 ? 'bg-red-500/10 text-red-500' : memPercent > 70 ? 'bg-orange-500/10 text-orange-500' : 'bg-purple-500/10 text-purple-500',
      progress: memPercent,
      status: memPercent > 85 ? 'critical' : memPercent > 70 ? 'warning' : 'healthy',
    },
    {
      label: 'Depolama (store.json)',
      value: `${formatBytes(data.storageUsed)}`,
      icon: <Database className="h-5 w-5" />,
      iconColor: storagePercent > 85 ? 'bg-red-500/10 text-red-500' : storagePercent > 70 ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500',
      progress: storagePercent,
      status: storagePercent > 85 ? 'critical' : storagePercent > 70 ? 'warning' : 'healthy',
    },
    {
      label: 'Mesajlar (24s)',
      value: data.messagesLast24h.toLocaleString('tr-TR'),
      icon: <Network className="h-5 w-5" />,
      iconColor: 'bg-cyan-500/10 text-cyan-500',
      status: 'healthy',
    },
  ]

  const overallStatus = metrics.some(m => m.status === 'critical')
    ? 'critical'
    : metrics.some(m => m.status === 'warning')
      ? 'warning'
      : 'healthy'

  const uptimeDays = Math.floor(data.uptime / 86400)
  const uptimeHours = Math.floor((data.uptime % 86400) / 3600)
  const uptimeStr = uptimeDays > 0 ? `${uptimeDays}g ${uptimeHours}s` : `${uptimeHours}s ${Math.floor((data.uptime % 3600) / 60)}dk`

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            Sunucu Durumu
            {statusIcons[overallStatus]}
          </div>
          <Badge variant={statusBadgeVariants[overallStatus]}>
            {statusLabels[overallStatus]}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {metrics.map((metric, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className={cn('flex-shrink-0 h-10 w-10 rounded-xl flex items-center justify-center', metric.iconColor)}>
                {metric.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate">{metric.label}</p>
                  <p className="text-sm font-mono text-foreground whitespace-nowrap">{metric.value}</p>
                </div>
                {metric.progress !== undefined && (
                  <Progress
                    value={metric.progress}
                    className="h-2 mt-1.5"
                    max={100}
                  />
                )}
                {metric.status && (
                  <div className="flex items-center gap-1 mt-1">
                    {statusIcons[metric.status]}
                    <span className="text-xs text-muted-foreground capitalize">{statusLabels[metric.status]}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t mt-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-primary">{uptimeStr}</p>
              <p className="text-xs text-muted-foreground">Uptime</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-green-500">{data.onlineUsers}</p>
              <p className="text-xs text-muted-foreground">Çevrimiçi Kullanıcı</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-blue-500">{data.totalServers}</p>
              <p className="text-xs text-muted-foreground">Toplam Sunucu</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}