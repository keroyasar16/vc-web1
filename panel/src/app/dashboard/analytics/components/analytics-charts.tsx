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

const mockData = {
  users: [
    { date: '2024-11-12', count: 10234 },
    { date: '2024-11-13', count: 10312 },
    { date: '2024-11-14', count: 10456 },
    { date: '2024-11-15', count: 10589 },
    { date: '2024-11-16', count: 10723 },
    { date: '2024-11-17', count: 10891 },
    { date: '2024-11-18', count: 11012 },
    { date: '2024-11-19', count: 11156 },
    { date: '2024-11-20', count: 11289 },
    { date: '2024-11-21', count: 11423 },
    { date: '2024-11-22', count: 11567 },
    { date: '2024-11-23', count: 11712 },
    { date: '2024-11-24', count: 11845 },
    { date: '2024-11-25', count: 11989 },
    { date: '2024-11-26', count: 12134 },
    { date: '2024-11-27', count: 12267 },
    { date: '2024-11-28', count: 12345 },
    { date: '2024-11-29', count: 12412 },
    { date: '2024-11-30', count: 12458 },
  ],
  servers: [
    { date: '2024-11-12', count: 3102 },
    { date: '2024-11-13', count: 3124 },
    { date: '2024-11-14', count: 3145 },
    { date: '2024-11-15', count: 3167 },
    { date: '2024-11-16', count: 3189 },
    { date: '2024-11-17', count: 3212 },
    { date: '2024-11-18', count: 3234 },
    { date: '2024-11-19', count: 3256 },
    { date: '2024-11-20', count: 3278 },
    { date: '2024-11-21', count: 3291 },
    { date: '2024-11-22', count: 3312 },
    { date: '2024-11-23', count: 3334 },
    { date: '2024-11-24', count: 3356 },
    { date: '2024-11-25', count: 3378 },
    { date: '2024-11-26', count: 3391 },
    { date: '2024-11-27', count: 3402 },
    { date: '2024-11-28', count: 3412 },
    { date: '2024-11-29', count: 3421 },
  ],
  messages: [
    { date: '2024-11-12', count: 38452 },
    { date: '2024-11-13', count: 39124 },
    { date: '2024-11-14', count: 40231 },
    { date: '2024-11-15', count: 41567 },
    { date: '2024-11-16', count: 42891 },
    { date: '2024-11-17', count: 43234 },
    { date: '2024-11-18', count: 42123 },
    { date: '2024-11-19', count: 41987 },
    { date: '2024-11-20', count: 43456 },
    { date: '2024-11-21', count: 44123 },
    { date: '2024-11-22', count: 44891 },
    { date: '2024-11-23', count: 45234 },
    { date: '2024-11-24', count: 44567 },
    { date: '2024-11-25', count: 45672 },
    { date: '2024-11-26', count: 46123 },
    { date: '2024-11-27', count: 45891 },
    { date: '2024-11-28', count: 46234 },
    { date: '2024-11-29', count: 46789 },
    { date: '2024-11-30', count: 45672 },
  ],
  distribution: [
    { name: '1-10 Üye', value: 1245, color: COLORS[0] },
    { name: '11-50 Üye', value: 987, color: COLORS[1] },
    { name: '51-100 Üye', value: 567, color: COLORS[2] },
    { name: '101-500 Üye', value: 423, color: COLORS[3] },
    { name: '500+ Üye', value: 199, color: COLORS[4] },
  ],
  channelTypes: [
    { name: 'Metin Kanalları', value: 45621, color: COLORS[0] },
    { name: 'Ses Kanalları', value: 12345, color: COLORS[1] },
    { name: 'Kategoriler', value: 8921, color: COLORS[2] },
  ],
  realtime: [
    { time: '00:00', online: 234, voice: 45 },
    { time: '02:00', online: 189, voice: 23 },
    { time: '04:00', online: 156, voice: 12 },
    { time: '06:00', online: 178, voice: 18 },
    { time: '08:00', online: 345, voice: 67 },
    { time: '10:00', online: 567, voice: 123 },
    { time: '12:00', online: 789, voice: 189 },
    { time: '14:00', online: 892, voice: 234 },
    { time: '16:00', online: 945, voice: 267 },
    { time: '18:00', online: 1123, voice: 345 },
    { time: '20:00', online: 1234, voice: 412 },
    { time: '22:00', online: 987, voice: 298 },
  ],
}

export function AnalyticsCharts({ type }: AnalyticsChartsProps) {
  const [data, setData] = React.useState<unknown[] | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setData(mockData[type] as unknown[])
      setLoading(false)
    }, 400)
    return () => clearTimeout(timer)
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

  if (!data) return null

  switch (type) {
    case 'users':
    case 'servers':
    case 'messages':
      return (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data as any[]} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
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
                data={data as any[]}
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
                {(data as any[]).map((entry, index) => (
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
            <LineChart data={data as any[]} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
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