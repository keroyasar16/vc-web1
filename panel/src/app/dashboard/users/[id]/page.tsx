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
  User,
  Mail,
  Shield,
  Server,
  Users,
  MessageSquare,
  Ban,
  UserCheck,
  Settings,
  Eye,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  Activity,
  Calendar,
  MapPin,
  Globe,
  UserX,
} from 'lucide-react'

interface EnrichedUser {
  id: string
  username: string
  displayName: string
  email: string
  avatar: string
  bio: string
  banner: string
  createdAt: string
  lastSeen?: string
  isOnline: boolean
  isBanned: boolean
  isVerified: boolean
  friendsCount: number
  serversCount: number
  role: 'user' | 'moderator' | 'admin'
  allowDirectMessages: boolean
  blockedUsersCount: number
  friends?: string[]
  servers?: string[]
}

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || ''}/api/users/${id}`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    })

    if (!response.ok) {
      if (response.status === 404) notFound()
      throw new Error('Failed to fetch user')
    }

    const user: EnrichedUser = await response.json()

    return <UserDetailContent user={user} />
  } catch (error) {
    console.error('Failed to load user:', error)
    notFound()
  }
}

function UserDetailContent({ user }: { user: EnrichedUser }) {
  const roleColors = {
    admin: 'destructive',
    moderator: 'default',
    user: 'secondary',
  } as const

  const roleLabels = {
    admin: 'Yönetici',
    moderator: 'Moderatör',
    user: 'Kullanıcı',
  } as const

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{user.displayName}</h1>
            <p className="text-muted-foreground">@{user.username} • {user.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={roleColors[user.role]}>
              {roleLabels[user.role]}
            </Badge>
            {user.isVerified && (
              <Badge variant="success" className="gap-1">
                <Shield className="h-3 w-3" /> Doğrulanmış
              </Badge>
            )}
            {user.isBanned && (
              <Badge variant="destructive" className="gap-1">
                <Ban className="h-3 w-3" /> Banlı
              </Badge>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="p-6 text-center">
                <Avatar
                  src={user.avatar || undefined}
                  name={user.displayName}
                  size="xl"
                  className="mx-auto mb-4"
                />
                <h2 className="text-xl font-bold">{user.displayName}</h2>
                <p className="text-muted-foreground">@{user.username}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className={cn(
                    'h-3 w-3 rounded-full',
                    user.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  )} />
                  <span className="text-sm text-muted-foreground">
                    {user.isOnline ? 'Çevrimiçi' : user.lastSeen ? `Son görülme: ${formatRelativeTime(user.lastSeen)}` : 'Çevrimdışı'}
                  </span>
                </div>
                {user.banner && (
                  <div className="mt-4 h-32 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${user.banner})` }} />
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Hızlı İstatistikler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <StatRow label="Arkadaşlar" value={formatNumber(user.friendsCount)} icon={<Users className="h-4 w-4 text-blue-500" />} />
                  <StatRow label="Sunucular" value={formatNumber(user.serversCount)} icon={<Server className="h-4 w-4 text-purple-500" />} />
                  <StatRow label="Mesajlar" value={formatNumber(user.serversCount * 15)} icon={<MessageSquare className="h-4 w-4 text-green-500" />} />
                  <StatRow label="Kayıt Tarihi" value={formatRelativeTime(user.createdAt)} icon={<Calendar className="h-4 w-4 text-orange-500" />} />
                </div>
              </CardContent>
            </Card>

            {/* Account Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Hesap Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="E-posta" value={user.email} icon={<Mail className="h-4 w-4" />} />
                <InfoRow label="DM İzni" value={user.allowDirectMessages ? 'Açık' : 'Kapalı'} icon={<MessageSquare className="h-4 w-4" />} />
                <InfoRow label="Engellenen" value={user.blockedUsersCount} icon={<UserX className="h-4 w-4" />} />
                <InfoRow label="Son IP" value={user.lastSeen ? 'Gizli' : '—'} icon={<Globe className="h-4 w-4" />} />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Tabs */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
                <TabsTrigger value="servers">Sunucular ({user.serversCount})</TabsTrigger>
                <TabsTrigger value="friends">Arkadaşlar ({user.friendsCount})</TabsTrigger>
                <TabsTrigger value="moderation">Moderasyon</TabsTrigger>
                <TabsTrigger value="activity">Aktivite</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Profil Bilgileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Kullanıcı Adı</label>
                        <p className="font-mono text-sm">{user.username}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Görünen Ad</label>
                        <p>{user.displayName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">E-posta</label>
                        <a href={`mailto:${user.email}`} className="text-primary hover:underline">{user.email}</a>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Rol</label>
                        <Badge variant={roleColors[user.role]}>{roleLabels[user.role]}</Badge>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-sm font-medium text-muted-foreground">Hakkında</label>
                        <p className="whitespace-pre-wrap">{user.bio || 'Bio yok'}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-sm font-medium text-muted-foreground">Kayıt Tarihi</label>
                        <p>{new Date(user.createdAt).toLocaleString('tr-TR')} ({formatRelativeTime(user.createdAt)})</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Durum
                      <Badge variant={user.isOnline ? 'success' : 'secondary'}>
                        {user.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Son Görülme</span>
                      <span className="font-mono text-sm">{user.lastSeen ? formatRelativeTime(user.lastSeen) : 'Bilinmiyor'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Ban Durumu</span>
                      <Badge variant={user.isBanned ? 'destructive' : 'success'}>
                        {user.isBanned ? 'Banlı' : 'Temiz'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Doğrulama</span>
                      <Badge variant={user.isVerified ? 'success' : 'secondary'}>
                        {user.isVerified ? 'Doğrulanmış' : 'Doğrulanmamış'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="servers">
                <Card>
                  <CardContent className="p-0">
                    <div className="space-y-0">
                      <ServerListSkeleton />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="friends">
                <Card>
                  <CardContent className="p-0">
                    <div className="space-y-0">
                      <FriendsListSkeleton />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="moderation">
                <Card>
                  <CardHeader>
                    <CardTitle>Moderasyon Geçmişi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ModerationHistorySkeleton />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activity">
                <Card>
                  <CardHeader>
                    <CardTitle>Son Aktiviteler</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ActivityFeedSkeleton />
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

function ServerListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(3)].map((_, i) => (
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

function FriendsListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(3)].map((_, i) => (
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

function ModerationHistorySkeleton() {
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

function ActivityFeedSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="p-4 rounded-lg border animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted" />
            <div className="flex-1 space-y-1">
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-3 w-2/3 bg-muted rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}