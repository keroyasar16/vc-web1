'use client'

import * as React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { SkeletonCard, SkeletonText } from '@/components/ui/skeleton'
import { formatBytes, formatNumber, cn } from '@/lib/utils'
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

const mockMetrics: ServerMetric[] = [
  {
    label: 'VC Sunucusu',
    value: 'Çevrimiçi',
    icon: <Server className="h-5 w-5" />,
    iconColor: 'bg-green-500/10 text-green-500',
    status: 'healthy',
  },
  {
    label: 'WebSocket Bağlantıları',
    value: '1,247',
    icon: <Activity className="h-5 w-5" />,
    iconColor: 'bg-blue-500/10 text-blue-500',
    status: 'healthy',
  },
  {
    label: 'CPU Kullanımı',
    value: '34%',
    icon: <Cpu className="h-5 w-5" />,
    iconColor: 'bg-orange-500/10 text-orange-500',
    progress: 34,
    status: 'healthy',
  },
  {
    label: 'RAM Kullanımı',
    value: '1.2 GB / 4 GB',
    icon: <MemoryStick className="h-5 w-5" />,
    iconColor: 'bg-purple-500/10 text-purple-500',
    progress: 30,
    status: 'healthy',
  },
  {
    label: 'Depolama',
    value: '2.4 GB / 20 GB',
    icon: <Database className="h-5 w-5" />,
    iconColor: 'bg-emerald-500/10 text-emerald-500',
    progress: 12,
    status: 'healthy',
  },
  {
    label: 'Ağ Trafiği',
    value: '45 MB/s',
    icon: <Network className="h-5 w-5" />,
    iconColor: 'bg-cyan-500/10 text-cyan-500',
    status: 'healthy',
  },
]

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

const statusBadgeVariants = {
  healthy: 'success',
  warning: 'warning',
  critical: 'destructive',
}

export function ServerStatus() {
  const [metrics, setMetrics] = React.useState<ServerMetric[] | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setMetrics(mockMetrics)
    }, 600)
    return () => clearTimeout(timer)
  }, [])

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Sunucu Durumu
            <Badge variant="success">Sağlıklı</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-1">
                  <SkeletonText lines={1} />
                  <Skeleton variant="rectangular" height={6} width="60%" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const overallStatus = metrics.some(m => m.status === 'critical')
    ? 'critical'
    : metrics.some(m => m.status === 'warning')
      ? 'warning'
      : 'healthy'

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
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-primary">99.97%</p>
              <p className="text-xs text-muted-foreground">Uptime (30 gün)</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-green-500">0</p>
              <p className="text-xs text-muted-foreground">Kesinti (24s)</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Need Progress component
import { Progress } from '@/components/ui/progress'