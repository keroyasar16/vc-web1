'use client'

import * as React from 'react'
import { notFound } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { formatRelativeTime, formatNumber, cn } from '@/lib/utils'
import {
  Server,
  Users,
  Hash,
  MessageSquare,
  Volume2,
  Settings,
  Shield,
  Ban,
  UserCheck,
  Eye,
  Edit,
  Trash2,
  Copy,
  Crown,
  Calendar,
  Globe,
  AlertTriangle,
} from 'lucide-react'

interface ServerDetail {
  id: string
  name: string
  description: string
  icon: string
  banner: string
  ownerId: string
  ownerName: string
  memberCount: number
  channelCount: number
  roleCount: number
  textChannels: number
  voiceChannels: number
  categories: number
  createdAt: string
  isVerified: boolean
  nsfw: boolean
  members: Record<string, { userId: string; roles: string[]; joinedAt: string; nickname?: string }>
  channels: Array<{ id: string; type: 'text' | 'voice' | 'category'; name: string; position: number; parentId?: string }>
  roles: Array<{ id: string; name: string; color: string; position: number; permissions: Record<string, boolean> }>
  bannedUserIds: string[]
}

export default async function ServerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || ''}/api/servers/${id}`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    })

    if (!response.ok) {
      if (response.status === 404) notFound()
      throw new Error('Failed to fetch server')
    }

    const server: ServerDetail = await response.json()

    return <ServerDetailContent server={server} />
  } catch (error) {
    console.error('Failed to load server:', error)
    notFound()
  }
}

function ServerDetailContent({ server }: { server: ServerDetail }) {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={server.icon || undefined} name={server.name} size="xl" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{server.name}</h1>
              <p className="text-muted-foreground">{server.id} • {server.memberCount} üye</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {server.isVerified && (
              <Badge variant="success" className="gap-1">
                <Shield className="h-3 w-3" /> Doğrulanmış
              </Badge>
            )}
            {server.nsfw && (
              <Badge variant="warning" className="gap-1">
                <AlertTriangle className="h-3 w-3" /> NSFW
              </Badge>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Server Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Server Banner */}
            {server.banner && (
              <Card className="overflow-hidden">
                <div className="h-48 w-full bg-cover bg-center" style={{ backgroundImage: `url(${server.banner})` }} />
              </Card>
            )}

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Sunucu İstatistikleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <StatRow label="Üyeler" value={formatNumber(server.memberCount)} icon={<Users className="h-4 w-4 text-blue-500" />} />
                  <StatRow label="Kanallar" value={formatNumber(server.channelCount)} icon={<Hash className="h-4 w-4 text-purple-500" />} />
                  <StatRow label="Roller" value={formatNumber(server.roleCount)} icon={<Shield className="h-4 w-4 text-green-500" />} />
                  <StatRow label="Yazı Kanalları" value={formatNumber(server.textChannels)} icon={<MessageSquare className="h-4 w-4 text-orange-500" />} />
                  <StatRow label="Ses Kanalları" value={formatNumber(server.voiceChannels)} icon={<Volume2 className="h-4 w-4 text-red-500" />} />
                  <StatRow label="Kategoriler" value={formatNumber(server.categories)} icon={<Hash className="h-4 w-4 text-gray-500" />} />
                  <StatRow label="Oluşturulma" value={formatRelativeTime(server.createdAt)} icon={<Calendar className="h-4 w-4 text-gray-500" />} />
                  <StatRow label="Sahip" value={server.ownerName} icon={<Crown className="h-4 w-4 text-yellow-500" />} />
                </div>
              </CardContent>
            </Card>

            {/* Server Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Ayarlar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="Açıklama" value={server.description || 'Açıklama yok'} icon={<MessageSquare className="h-4 w-4" />} />
                <InfoRow label="NSFW" value={server.nsfw ? 'Evet' : 'Hayır'} icon={<AlertTriangle className="h-4 w-4" />} />
                <InfoRow label="Doğrulanmış" value={server.isVerified ? 'Evet' : 'Hayır'} icon={<Shield className="h-4 w-4" />} />
                <InfoRow label="Banlı Üyeler" value={server.bannedUserIds.length} icon={<Ban className="h-4 w-4" />} />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Tabs */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
                <TabsTrigger value="channels">Kanallar ({server.channelCount})</TabsTrigger>
                <TabsTrigger value="roles">Roller ({server.roleCount})</TabsTrigger>
                <TabsTrigger value="members">Üyeler ({server.memberCount})</TabsTrigger>
                <TabsTrigger value="moderation">Moderasyon</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Sunucu Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="text-sm font-medium text-muted-foreground">Açıklama</label>
                        <p className="whitespace-pre-wrap">{server.description || 'Açıklama yok'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Sunucu ID</label>
                        <p className="font-mono text-sm">{server.id}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Sahip</label>
                        <p>{server.ownerName} ({server.ownerId})</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Oluşturulma</label>
                        <p>{new Date(server.createdAt).toLocaleString('tr-TR')} ({formatRelativeTime(server.createdAt)})</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="channels">
                <Card>
                  <CardContent className="p-0">
                    <ChannelsListSkeleton />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="roles">
                <Card>
                  <CardContent className="p-0">
                    <RolesListSkeleton />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="members">
                <Card>
                  <CardContent className="p-0">
                    <MembersListSkeleton />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="moderation">
                <Card>
                  <CardHeader>
                    <CardTitle>Moderasyon</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ModerationSkeleton />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function StatRow({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
      <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-background">{icon}</div>
      <div className="flex-1 text-left">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  )
}

function InfoRow({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-muted">{icon}</div>
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium text-sm">{value}</p>
      </div>
    </div>
  )
}

function ChannelsListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
          <div className="h-10 w-10 rounded-lg bg-muted" />
          <div className="flex-1 space-y-1">
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-3 w-1/2 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

function RolesListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
          <div className="h-10 w-10 rounded-lg bg-muted" />
          <div className="flex-1 space-y-1">
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-3 w-1/2 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

function MembersListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
          <div className="h-10 w-10 rounded-full bg-muted" />
          <div className="flex-1 space-y-1">
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-3 w-1/2 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

function ModerationSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="p-4 rounded-lg border animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted" />
            <div className="flex-1 space-y-1">
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-3 w-1/3 bg-muted rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}