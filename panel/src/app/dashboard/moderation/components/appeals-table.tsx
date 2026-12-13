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
  AlertTriangle,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  Users,
  Shield,
  Gavel,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface Appeal {
  id: string
  banId: string
  userId: string
  user?: { id: string; username: string; displayName: string; avatar: string } | null
  ban?: { id: string; reason: string; serverId: string } | null
  reason: string
  status: 'pending' | 'approved' | 'denied'
  moderatorId?: string
  moderator?: { id: string; username: string; displayName: string } | null
  moderatorNote?: string
  createdAt: string
  resolvedAt?: string
}

interface AppealResponse {
  appeals: Appeal[]
  total: number
  page: number
  pageSize: number
}

export function AppealsTable() {
  const [appeals, setAppeals] = React.useState<Appeal[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [statusFilter, setStatusFilter] = React.useState('')
  const [globalSearch, setGlobalSearch] = React.useState('')

  const fetchAppeals = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(pagination.pageIndex))
      params.set('pageSize', String(pagination.pageSize))
      if (statusFilter) params.set('status', statusFilter)
      const res = await fetch(`/api/moderation/appeals?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch appeals')
      const data: AppealResponse = await res.json()
      setAppeals(data.appeals)
    } catch (error) {
      console.error('[AppealsTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'İtirazlar yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, statusFilter])

  React.useEffect(() => {
    fetchAppeals()
  }, [fetchAppeals])

  const filteredAppeals = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return appeals.filter(appeal => {
      const matchesSearch =
        appeal.user?.username?.toLowerCase().includes(searchTerm) ||
        appeal.user?.displayName?.toLowerCase().includes(searchTerm) ||
        appeal.reason.toLowerCase().includes(searchTerm) ||
        appeal.ban?.reason?.toLowerCase().includes(searchTerm) ||
        (appeal.ban?.serverId ? 'global' : '').includes(searchTerm) ||
        appeal.id.toLowerCase().includes(searchTerm)

      const matchesStatus = !statusFilter || appeal.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appeals, globalSearch, statusFilter])

  const handleResolve = async (appealId: string, status: 'approved' | 'denied') => {
    const actionLabel = status === 'approved' ? 'Kabul Edildi' : 'Reddedildi'
    if (!confirm(`Bu itirazı "${actionLabel}" olarak işaretlemek istediğinizden emin misiniz?`)) return
    try {
      const res = await fetch('/api/moderation/appeals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appealId, status }),
        credentials: 'include',
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to resolve appeal')
      }
      toast({ title: 'Başarılı', description: `İtiraz ${actionLabel.toLowerCase()} olarak işaretlendi` })
      fetchAppeals()
    } catch (error) {
      console.error('[AppealsTable] Resolve error:', error)
      toast({ title: 'Hata', description: 'İtiraz işaretlenemedi', variant: 'destructive' })
    }
  }

  const copyAppealId = (appealId: string) => {
    navigator.clipboard.writeText(appealId)
    toast({ title: 'Kopyalandı', description: 'İtiraz ID panoya kopyalandı' })
  }

  const statusLabels = {
    pending: 'Bekliyor',
    approved: 'Kabul Edildi',
    denied: 'Reddedildi',
  }

  const statusVariants = {
    pending: 'warning',
    approved: 'success',
    denied: 'destructive',
  } as const

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>Ban Sebebi</TableHead>
              <TableHead>İtiraz Sebebi</TableHead>
              <TableHead>Sunucu</TableHead>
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
            placeholder="İtiraz ara (kullanıcı, sebep, sunucu)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="İtiraz ara"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input w-40"
          >
            <option value="">Tüm Durumlar</option>
            <option value="pending">Bekliyor</option>
            <option value="approved">Kabul Edildi</option>
            <option value="denied">Reddedildi</option>
          </select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kullanıcı</TableHead>
            <TableHead>Ban Sebebi</TableHead>
            <TableHead>İtiraz Sebebi</TableHead>
            <TableHead>Sunucu</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead>Tarih</TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAppeals.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                İtiraz kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            filteredAppeals.map(appeal => (
              <TableRow key={appeal.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={appeal.user?.avatar || undefined} name={appeal.user?.username || appeal.user?.displayName || 'Bilinmiyor'} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${appeal.userId}`} className="hover:text-primary">
                        {appeal.user?.displayName || appeal.user?.username || 'Bilinmiyor'}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="max-w-xs truncate" title={appeal.ban?.reason || ''}>{appeal.ban?.reason || 'Bilinmiyor'}</p>
                </TableCell>
                <TableCell>
                  <p className="max-w-xs truncate" title={appeal.reason}>{appeal.reason}</p>
                </TableCell>
                <TableCell>
                  {appeal.ban?.serverId ? (
                    <Link href={`/dashboard/servers/${appeal.ban.serverId}`} className="hover:text-primary">
                      #{appeal.ban.serverId}
                    </Link>
                  ) : (
                    <Badge variant="destructive">Global</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariants[appeal.status]}>
                    {statusLabels[appeal.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(appeal.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/appeals/${appeal.id}`}>
                      <Eye className="h-4 w-4" /> Detaylar
                    </DropdownMenuItem>
                    {appeal.status === 'pending' && (
                      <>
                        <DropdownMenuItem onClick={() => handleResolve(appeal.id, 'approved')}>
                          <CheckCircle className="h-4 w-4" /> Kabul Et
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleResolve(appeal.id, 'denied')} destructive>
                          <XCircle className="h-4 w-4" /> Reddet
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/users/${appeal.userId}`}>
                      <Users className="h-4 w-4" /> Kullanıcıya Git
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/bans/${appeal.banId}`}>
                      <Shield className="h-4 w-4" /> Ban Kaydına Git
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => copyAppealId(appeal.id)}>
                      <Copy className="h-4 w-4" /> ID Kopyala
                    </DropdownMenuItem>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div className="p-4 border-t">
        <Pagination
          page={pagination.pageIndex}
          pageSize={pagination.pageSize}
          total={filteredAppeals.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}