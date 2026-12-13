'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown'
import { Pagination } from '@/components/ui/pagination'
import { SkeletonTableRow } from '@/components/ui/skeleton'
import { Avatar } from '@/components/ui/avatar'
import { formatRelativeTime, getBadgeVariant, cn } from '@/lib/utils'
import {
  Search,
  MoreHorizontal,
  Megaphone,
  Copy,
  Eye,
  Edit,
  Trash2,
  Globe,
  Users,
  Hash,
  CheckCircle,
  XCircle,
  Plus,
  Loader2,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface Announcement {
  id: string
  title: string
  content: string
  authorId: string
  author?: { id: string; username: string; displayName: string; avatar: string } | null
  target: 'global' | 'server' | 'user'
  targetId?: string
  targetName?: string
  priority: 'low' | 'normal' | 'high' | 'critical'
  published: boolean
  createdAt: string
  publishedAt?: string
}

interface AnnouncementResponse {
  announcements: Announcement[]
}

interface CreateAnnouncementRequest {
  title: string
  content: string
  target: 'global' | 'server' | 'user'
  targetId?: string
  priority?: 'low' | 'normal' | 'high' | 'critical'
}

export function AnnouncementsTable() {
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')

  const fetchAnnouncements = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/moderation/announcements', { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch announcements')
      const data: AnnouncementResponse = await res.json()
      setAnnouncements(data.announcements)
    } catch (error) {
      console.error('[AnnouncementsTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'Duyurular yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchAnnouncements()
  }, [fetchAnnouncements])

  const filteredAnnouncements = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return announcements.filter(anc =>
      anc.title.toLowerCase().includes(searchTerm) ||
      anc.content.toLowerCase().includes(searchTerm) ||
      anc.author?.displayName?.toLowerCase().includes(searchTerm) ||
      anc.author?.username?.toLowerCase().includes(searchTerm) ||
      (anc.targetName?.toLowerCase().includes(searchTerm) ?? false) ||
      anc.id.toLowerCase().includes(searchTerm)
    )
  }, [announcements, globalSearch])

  const paginatedAnnouncements = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredAnnouncements.slice(start, start + pagination.pageSize)
  }, [filteredAnnouncements, pagination])

  const handleCreateAnnouncement = async () => {
    const title = prompt('Duyuru başlığı:')
    if (!title) return
    const content = prompt('Duyuru içeriği:')
    if (!content) return

    const target = (prompt('Hedef (global/server/user):') || 'global') as 'global' | 'server' | 'user'
    let targetId: string | undefined
    if (target === 'server') {
      targetId = prompt('Sunucu ID:') || undefined
    } else if (target === 'user') {
      targetId = prompt('Kullanıcı ID:') || undefined
    }

    const priority = (prompt('Öncelik (low/normal/high/critical):') || 'normal') as 'low' | 'normal' | 'high' | 'critical'

    try {
      const res = await fetch('/api/moderation/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, target, targetId, priority }),
        credentials: 'include',
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create announcement')
      }
      toast({ title: 'Başarılı', description: 'Duyuru oluşturuldu' })
      fetchAnnouncements()
    } catch (error) {
      console.error('[AnnouncementsTable] Create error:', error)
      toast({ title: 'Hata', description: 'Duyuru oluşturulamadı', variant: 'destructive' })
    }
  }

  const copyAnnouncementId = (announcementId: string) => {
    navigator.clipboard.writeText(announcementId)
    toast({ title: 'Kopyalandı', description: 'Duyuru ID panoya kopyalandı' })
  }

  const targetLabels = {
    global: 'Genel',
    server: 'Sunucu',
    user: 'Kullanıcı',
  }

  const targetIcons = {
    global: Globe,
    server: Users,
    user: Hash,
  }

  const priorityLabels = {
    low: 'Düşük',
    normal: 'Normal',
    high: 'Yüksek',
    critical: 'Kritik',
  }

  const priorityVariants = {
    low: 'secondary',
    normal: 'info',
    high: 'warning',
    critical: 'destructive',
  } as const

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Başlık</TableHead>
              <TableHead>Yazar</TableHead>
              <TableHead>Hedef</TableHead>
              <TableHead>Öncelik</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Tarih</TableHead>
              <TableHead className="w-32">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <SkeletonTableRow key={i} columns={7} />
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <div className="p-4 border-b flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Duyuru ara (başlık, içerik, yazar)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="Duyuru ara"
          />
        </div>
        <Button className="sm:ml-auto" onClick={handleCreateAnnouncement}>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Duyuru
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Başlık</TableHead>
            <TableHead>Yazar</TableHead>
            <TableHead>Hedef</TableHead>
            <TableHead>Öncelik</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead>Tarih</TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedAnnouncements.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Duyuru bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedAnnouncements.map(anc => {
              const TargetIcon = targetIcons[anc.target]
              return (
                <TableRow key={anc.id}>
                  <TableCell className="font-medium">
                    <p className="truncate max-w-xs" title={anc.title}>{anc.title}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{anc.content}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar src={anc.author?.avatar || undefined} name={anc.author?.username || anc.author?.displayName || 'Bilinmiyor'} size="sm" />
                      <Link href={`/dashboard/users/${anc.authorId}`} className="hover:text-primary text-sm">
                        {anc.author?.displayName || anc.author?.username || 'Bilinmiyor'}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <TargetIcon className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm">{targetLabels[anc.target]}</span>
                      {anc.targetName && (
                        <span className="text-xs text-muted-foreground">#{anc.targetName}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityVariants[anc.priority]}>
                      {priorityLabels[anc.priority]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={anc.published ? 'success' : 'warning'}>
                      {anc.published ? 'Yayınlandı' : 'Taslak'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {anc.published && anc.publishedAt
                      ? formatRelativeTime(anc.publishedAt)
                      : formatRelativeTime(anc.createdAt)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/announcements/${anc.id}`}>
                        <Eye className="h-4 w-4" /> Detaylar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/announcements/${anc.id}/edit`}>
                        <Edit className="h-4 w-4" /> Düzenle
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => copyAnnouncementId(anc.id)}>
                        <Copy className="h-4 w-4" /> ID Kopyala
                      </DropdownMenuItem>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>

      <div className="p-4 border-t">
        <Pagination
          page={pagination.pageIndex}
          pageSize={pagination.pageSize}
          total={filteredAnnouncements.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}