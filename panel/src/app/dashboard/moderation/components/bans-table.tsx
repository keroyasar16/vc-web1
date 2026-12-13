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
  Ban,
  UserCheck,
  Copy,
  Eye,
  Calendar,
  User,
  Shield,
  AlertTriangle,
  Plus,
  Loader2,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface Ban {
  id: string
  userId: string
  user?: { id: string; username: string; displayName: string; avatar: string } | null
  serverId?: string
  server?: { id: string; name: string; icon: string } | null
  moderatorId: string
  moderator?: { id: string; username: string; displayName: string } | null
  reason: string
  expiresAt?: string
  createdAt: string
  active: boolean
  isExpired: boolean
}

interface BanResponse {
  bans: Ban[]
  total: number
  page: number
  pageSize: number
}

export function BansTable() {
  const [bans, setBans] = React.useState<Ban[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')
  const [serverId, setServerId] = React.useState<string | undefined>()

  const fetchBans = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(pagination.pageIndex))
      params.set('pageSize', String(pagination.pageSize))
      if (serverId) params.set('serverId', serverId)
      const res = await fetch(`/api/moderation/bans?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch bans')
      const data: BanResponse = await res.json()
      setBans(data.bans)
    } catch (error) {
      console.error('[BansTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'Banlar yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, serverId])

  React.useEffect(() => {
    fetchBans()
  }, [fetchBans])

  const filteredBans = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return bans.filter(ban =>
      ban.user?.username?.toLowerCase().includes(searchTerm) ||
      ban.user?.displayName?.toLowerCase().includes(searchTerm) ||
      ban.reason.toLowerCase().includes(searchTerm) ||
      ban.moderator?.username?.toLowerCase().includes(searchTerm) ||
      (ban.server?.name?.toLowerCase().includes(searchTerm) ?? false) ||
      ban.id.toLowerCase().includes(searchTerm)
    )
  }, [bans, globalSearch])

  const handleUnban = async (banId: string) => {
    if (!confirm('Bu banı kaldırmak istediğinizden emin misiniz?')) return
    try {
      const res = await fetch(`/api/moderation/bans?banId=${banId}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to unban')
      }
      toast({ title: 'Başarılı', description: 'Ban kaldırıldı' })
      fetchBans()
    } catch (error) {
      console.error('[BansTable] Unban error:', error)
      toast({ title: 'Hata', description: 'Ban kaldırılamadı', variant: 'destructive' })
    }
  }

  const handleExtend = (banId: string) => {
    toast({ title: 'Bilgi', description: 'Süre uzatma özelliği yakında eklenecek' })
  }

  const copyBanId = (banId: string) => {
    navigator.clipboard.writeText(banId)
    toast({ title: 'Kopyalandı', description: 'Ban ID panoya kopyalandı' })
  }

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>Sunucu</TableHead>
              <TableHead>Sebep</TableHead>
              <TableHead>Moderatör</TableHead>
              <TableHead>Süre</TableHead>
              <TableHead>Durum</TableHead>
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
            placeholder="Ban ara (kullanıcı, sebep, moderatör)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="Ban ara"
          />
        </div>
        <Button
          className="sm:ml-auto"
          onClick={() => toast({ title: 'Bilgi', description: 'Yeni ban ekleme özelliği yakında eklenecek' })}
        >
          <Plus className="h-4 w-4 mr-2" />
          Yeni Ban Ekle
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kullanıcı</TableHead>
            <TableHead>Sunucu</TableHead>
            <TableHead>Sebep</TableHead>
            <TableHead>Moderatör</TableHead>
            <TableHead>Süre</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredBans.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Ban kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            filteredBans.map(ban => {
              const isExpired = ban.isExpired
              const isPermanent = !ban.expiresAt

              return (
                <TableRow key={ban.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar src={ban.user?.avatar || undefined} name={ban.user?.username || ban.user?.displayName || 'Bilinmiyor'} size="sm" />
                      <div>
                        <Link href={`/dashboard/users/${ban.userId}`} className="hover:text-primary">
                          {ban.user?.displayName || ban.user?.username || 'Bilinmiyor'}
                        </Link>
                        <p className="text-xs text-muted-foreground">{ban.user?.username || ban.userId}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {ban.server ? (
                      <Link href={`/dashboard/servers/${ban.server.id}`} className="hover:text-primary">
                        #{ban.server.name}
                      </Link>
                    ) : (
                      <Badge variant="destructive">Global</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="max-w-xs truncate" title={ban.reason}>{ban.reason}</p>
                  </TableCell>
                  <TableCell>
                    <Link href={`/dashboard/users/${ban.moderatorId}`} className="hover:text-primary">
                      {ban.moderator?.displayName || ban.moderator?.username || 'Bilinmiyor'}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {isPermanent ? (
                        <Badge variant="destructive">Sınırsız</Badge>
                      ) : isExpired ? (
                        <Badge variant="secondary">Süresi doldu</Badge>
                      ) : (
                        <>
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{formatRelativeTime(ban.expiresAt!)} kaldı</span>
                        </>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(
                      ban.active ? (isExpired ? 'inactive' : 'active') : 'inactive'
                    )}>
                      {ban.active ? (isExpired ? 'Süresi Doldu' : 'Aktif') : 'Kaldırıldı'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/bans/${ban.id}`}>
                        <Eye className="h-4 w-4" /> Detaylar
                      </DropdownMenuItem>
                      {ban.active && !isExpired && (
                        <DropdownMenuItem onClick={() => handleUnban(ban.id)}>
                          <UserCheck className="h-4 w-4" /> Banı Kaldır
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleExtend(ban.id)}>
                        <Calendar className="h-4 w-4" /> Süre Uzat
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => copyBanId(ban.id)}>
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
          total={filteredBans.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}