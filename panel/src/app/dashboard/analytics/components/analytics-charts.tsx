'use client'

import * as React from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { SkeletonCard, SkeletonText } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  Users,
  Server,
  MessageSquare,
  BarChart3,
  Activity,
  TrendingUp,
} from 'lucide-react'

type ChartType = 'users' | 'servers' | 'messages' | 'distribution' | 'realtime'

interface AnalyticsChartsProps {
  type: ChartType
}

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']

interface GrowthDataPoint {
  date: string
  count: number
}

interface DistributionDataPoint {
  name: string
  value: number
  color: string
}

interface RealtimeDataPoint {
  time: string
  online: number
  voice: number
}

export function AnalyticsCharts({ type }: AnalyticsChartsProps) {
  const [data, setData] = React.useState<unknown[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let mounted = true

    async function fetchData() {
      try {
        setLoading(true)
        setError(null)

        let endpoint = ''
        switch (type) {
          case 'users':
          case 'servers':
          case 'messages':
            endpoint = `/api/analytics/growth?type=${type}&days=30`
            break
          case 'distribution':
            endpoint = '/api/analytics/distribution'
            break
          case 'realtime':
            endpoint = '/api/analytics/realtime'
            break
        }

        const response = await fetch(endpoint, { credentials: 'include' })
        if (!response.ok) throw new Error('Failed to fetch data')
        const result = await response.json()

        if (mounted) {
          let chartData: unknown[] = []
          switch (type) {
            case 'users':
            case 'servers':
            case 'messages':
              chartData = result.data || []
              break
            case 'distribution':
              // Extract server size distribution from the API response
              const sizeDist = result.serverSizeDistribution || {}
              chartData = [
                { name: '1-10 Üye', value: sizeDist['1-10'] || 0, color: COLORS[0] },
                { name: '11-50 Üye', value: sizeDist['11-50'] || 0, color: COLORS[1] },
                { name: '51-100 Üye', value: sizeDist['51-100'] || 0, color: COLORS[2] },
                { name: '101-500 Üye', value: sizeDist['101-500'] || 0, color: COLORS[3] },
                { name: '500+ Üye', value: sizeDist['500+'] || 0, color: COLORS[4] },
              ].filter(d => d.value > 0)
              break
            case 'realtime':
              // Generate mock realtime data based on current online count
              // In a real implementation, this would come from a time-series database
              const onlineCount = result.onlineCount || 0
              const now = new Date()
              chartData = Array.from({ length: 12 }, (_, i) => {
                const hour = (now.getHours() - 11 + i + 24) % 24
                const time = `${hour.toString().padStart(2, '0')}:00`
                // Simulate realistic daily pattern
                const baseOnline = Math.max(1, Math.floor(onlineCount * (0.3 + 0.7 * Math.sin((hour - 6) * Math.PI / 12))))
                const variation = Math.floor(Math.random() * baseOnline * 0.3)
                const online = Math.max(0, baseOnline + variation)
                const voice = Math.max(0, Math.floor(online * (0.1 + Math.random() * 0.2)))
                return { time, online, voice }
              })
              break
          }
          setData(chartData)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Error')
          setLoading(false)
        }
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 60000) // Refresh every minute

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [type])

  const config = {
    users: {
      title: 'Kullanıcı Büyümesi (30 Gün)',
      icon: Users,
      description: 'Toplam kayıtlı kullanıcı sayısının zaman içindeki değişimi',
    },
    servers: {
      title: 'Sunucu Büyümesi (30 Gün)',
      icon: Server,
      description: 'Toplam sunucu sayısının zaman içindeki değişimi',
    },
    messages: {
      title: 'Günlük Mesaj Aktivitesi (30 Gün)',
      icon: MessageSquare,
      description: 'Günlük gönderilen mesaj sayısının trendi',
    },
    distribution: {
      title: 'Sunucu Boyutu Dağılımı',
      icon: BarChart3,
      description: 'Sunucuların üye sayısına göre dağılımı',
    },
    realtime: {
      title: 'Gerçek Zamanlı Aktivite (24 Saat)',
      icon: Activity,
      description: 'Son 24 saatteki çevrimiçi ve ses bağlantısı kullanıcıları',
    },
  }

  const cfg = config[type]

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <SkeletonCard className="w-64 mx-auto mb-4" />
          <SkeletonText lines={1} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-80 flex items-center justify-center text-red-500">
        Veri yüklenemedi: {error}
      </div>
    )
  }

  if (!data) return null

  switch (type) {
    case 'users':
    case 'servers':
    case 'messages':
      return (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data as GrowthDataPoint[]} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`color-${type}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value) => value >= 1000 ? (value/1000).toFixed(1)+'k' : value}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: number) => [value.toLocaleString('tr-TR'), cfg.title]}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="count"
                stroke={COLORS[0]}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#color-${type})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )

    case 'distribution':
      return (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data as DistributionDataPoint[]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                labelLine={false}
              >
                {(data as DistributionDataPoint[]).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [value.toLocaleString('tr-TR'), 'Sunucu']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )

    case 'realtime':
      return (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data as RealtimeDataPoint[]} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="time"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="online"
                stroke={COLORS[0]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                name="Çevrimiçi"
              />
              <Line
                type="monotone"
                dataKey="voice"
                stroke={COLORS[1]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                name="Ses Bağlantısı"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )

    default:
      return null
  }
}