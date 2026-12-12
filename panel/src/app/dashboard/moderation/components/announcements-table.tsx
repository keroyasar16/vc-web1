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
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown'
import { Pagination } from '@/components/ui/pagination'
import { SkeletonTableRow } from '@/components/ui/skeleton'
import { Avatar } from '@/components/ui/avatar'
import { formatRelativeTime, formatNumber, cn, getBadgeVariant } from '@/lib/utils'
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
} from 'lucide-react'

interface Announcement {
  id: string
  title: string
  content: string
  authorId: string
  authorName: string
  authorAvatar: string
  target: 'global' | 'server' | 'user'
  targetId?: string
  targetName?: string
  priority: 'low' | 'normal' | 'high' | 'critical'
  published: boolean
  createdAt: string
  publishedAt?: string
}

const mockAnnouncements: Announcement[] = [
  {
    id: 'anc_1',
    title: 'Sunucu Bakımı Planlanıyor',
    content: 'Değerli kullanıcılarımız, 15 Aralık 2024 Pazar günü 02:00-04:00 arası planlı bakım nedeniyle hizmetlerimiz kesintiye uğrayacaktır. Anlayışınız için teşekkürler.',
    authorId: 'usr_4',
    authorName: 'Community Manager',
    authorAvatar: '',
    target: 'global',
    priority: 'high',
    published: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    publishedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'anc_2',
    title: 'Yeni Özellikler: Ekran Paylaşımı İyileştirmeleri',
    content: 'Ekran paylaşımı artık 1080p 60fps destekliyor. Ses paylaşımı da eklendi. Detaylar için #duyurular kanalını kontrol edin.',
    authorId: 'usr_4',
    authorName: 'Community Manager',
    authorAvatar: '',
    target: 'global',
    priority: 'normal',
    published: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    publishedAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'anc_3',
    title: 'Gaming Hub - Turnuva Duyurusu',
    content: 'Bu hafta sonu Valorant turnuvası düzenlenecek. Kayıtlar #turnuva-kayit kanalından yapılabilir. Ödüller: 1. 5000 VC Coin, 2. 3000 VC Coin, 3. 1000 VC Coin.',
    authorId: 'usr_1',
    authorName: 'ProGamer2024',
    authorAvatar: '',
    target: 'server',
    targetId: 'srv_1',
    targetName: 'Gaming Hub',
    priority: 'normal',
    published: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'anc_4',
    title: 'Önemli Güvenlik Güncellemesi',
    content: 'Son güvenlik açığı kapatıldı. Tüm kullanıcılar şifrelerini güncellemelidir. 2FA etkinleştirme şiddetle önerilir.',
    authorId: 'usr_7',
    authorName: 'ModerationBot',
    authorAvatar: '',
    target: 'global',
    priority: 'critical',
    published: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]

export function AnnouncementsTable() {
  const [announcements, setAnnouncements] = React.useState<typeof mockAnnouncements | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setAnnouncements(mockAnnouncements)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredAnnouncements = React.useMemo(() => {
    if (!announcements) return []
    const searchTerm = globalSearch.toLowerCase()
    return announcements.filter(anc =>
      anc.title.toLowerCase().includes(searchTerm) ||
      anc.content.toLowerCase().includes(searchTerm) ||
      anc.authorName.toLowerCase().includes(searchTerm) ||
      (anc.targetName?.toLowerCase().includes(searchTerm) ?? false) ||
      anc.id.toLowerCase().includes(searchTerm)
    )
  }, [announcements, globalSearch])

  const paginatedAnnouncements = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredAnnouncements.slice(start, start + pagination.pageSize)
  }, [filteredAnnouncements, pagination])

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
        <Button className="sm:ml-auto">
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
                      <Avatar src={anc.authorAvatar || undefined} name={anc.authorName} size="sm" />
                      <Link href={`/dashboard/users/${anc.authorId}`} className="hover:text-primary text-sm">
                        {anc.authorName}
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
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/moderation/announcements/${anc.id}`}>
                          <Eye className="h-4 w-4" /> Detaylar
                        </Link>
                      </DropdownMenuItem>
                      {!anc.published && (
                        <DropdownMenuItem onClick={() => handlePublish(anc.id)}>
                          <CheckCircle className="h-4 w-4" /> Yayınla
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/moderation/announcements/${anc.id}/edit`}>
                          <Edit className="h-4 w-4" /> Düzenle
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDelete(anc.id)} destructive>
                        <Trash2 className="h-4 w-4" /> Sil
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

function handlePublish(id: string) { console.log('Publish:', id) }
function handleDelete(id: string) { console.log('Delete:', id) }