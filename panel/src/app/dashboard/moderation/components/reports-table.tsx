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
  Flag,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  MessageSquare,
  Users,
  Shield,
  AlertTriangle,
  Loader2,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface Report {
  id: string
  reporterId: string
  reporter?: { id: string; username: string; displayName: string; avatar: string } | null
  reportedUserId: string
  reported?: { id: string; username: string; displayName: string; avatar: string } | null
  serverId?: string
  server?: { id: string; name: string; icon: string } | null
  channelId?: string
  channel?: { id: string; name: string; type: string } | null
  reason: string
  description: string
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed'
  moderatorId?: string
  moderator?: { id: string; username: string; displayName: string } | null
  moderatorNote?: string
  createdAt: string
  resolvedAt?: string
}

interface ReportResponse {
  reports: Report[]
  total: number
  page: number
  pageSize: number
}

export function ReportsTable() {
  const [reports, setReports] = React.useState<Report[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [statusFilter, setStatusFilter] = React.useState('')
  const [globalSearch, setGlobalSearch] = React.useState('')

  const fetchReports = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(pagination.pageIndex))
      params.set('pageSize', String(pagination.pageSize))
      if (statusFilter) params.set('status', statusFilter)
      const res = await fetch(`/api/moderation/reports?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch reports')
      const data: ReportResponse = await res.json()
      setReports(data.reports)
    } catch (error) {
      console.error('[ReportsTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'Raporlar yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, statusFilter])

  React.useEffect(() => {
    fetchReports()
  }, [fetchReports])

  const filteredReports = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return reports.filter(report => {
      const matchesSearch =
        report.reporter?.username?.toLowerCase().includes(searchTerm) ||
        report.reporter?.displayName?.toLowerCase().includes(searchTerm) ||
        report.reported?.username?.toLowerCase().includes(searchTerm) ||
        report.reported?.displayName?.toLowerCase().includes(searchTerm) ||
        report.reason.toLowerCase().includes(searchTerm) ||
        report.description.toLowerCase().includes(searchTerm) ||
        (report.server?.name?.toLowerCase().includes(searchTerm) ?? false) ||
        report.id.toLowerCase().includes(searchTerm)

      const matchesStatus = !statusFilter || report.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [reports, globalSearch, statusFilter])

  const handleResolve = async (reportId: string, status: 'resolved' | 'dismissed') => {
    const actionLabel = status === 'resolved' ? 'Çözüldü' : 'Reddedildi'
    if (!confirm(`Bu raporu "${actionLabel}" olarak işaretlemek istediğinizden emin misiniz?`)) return
    try {
      const res = await fetch('/api/moderation/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, status }),
        credentials: 'include',
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to resolve report')
      }
      toast({ title: 'Başarılı', description: `Rapor ${actionLabel.toLowerCase()} olarak işaretlendi` })
      fetchReports()
    } catch (error) {
      console.error('[ReportsTable] Resolve error:', error)
      toast({ title: 'Hata', description: 'Rapor işaretlenemedi', variant: 'destructive' })
    }
  }

  const copyReportId = (reportId: string) => {
    navigator.clipboard.writeText(reportId)
    toast({ title: 'Kopyalandı', description: 'Rapor ID panoya kopyalandı' })
  }

  const statusLabels = {
    pending: 'Bekliyor',
    reviewing: 'İnceleniyor',
    resolved: 'Çözüldü',
    dismissed: 'Reddedildi',
  }

  const statusVariants = {
    pending: 'warning',
    reviewing: 'info',
    resolved: 'success',
    dismissed: 'secondary',
  } as const

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Raporlayan</TableHead>
              <TableHead>Raporlanan</TableHead>
              <TableHead>Sunucu/Kanal</TableHead>
              <TableHead>Sebep</TableHead>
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
            placeholder="Rapor ara (kullanıcı, sebep, açıklama)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="Rapor ara"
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
            <option value="reviewing">İnceleniyor</option>
            <option value="resolved">Çözüldü</option>
            <option value="dismissed">Reddedildi</option>
          </select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Raporlayan</TableHead>
            <TableHead>Raporlanan</TableHead>
            <TableHead>Sunucu/Kanal</TableHead>
            <TableHead>Sebep</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead>Tarih</TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredReports.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Rapor bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            filteredReports.map(report => (
              <TableRow key={report.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={report.reporter?.avatar || undefined} name={report.reporter?.username || report.reporter?.displayName || 'Bilinmiyor'} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${report.reporterId}`} className="hover:text-primary">
                        {report.reporter?.displayName || report.reporter?.username || 'Bilinmiyor'}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={report.reported?.avatar || undefined} name={report.reported?.username || report.reported?.displayName || 'Bilinmiyor'} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${report.reportedUserId}`} className="hover:text-primary">
                        {report.reported?.displayName || report.reported?.username || 'Bilinmiyor'}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    {report.server && (
                      <Link href={`/dashboard/servers/${report.server.id}`} className="hover:text-primary text-sm">
                        #{report.server.name}
                      </Link>
                    )}
                    {report.channel && (
                      <p className="text-xs text-muted-foreground">#{report.channel.name}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="max-w-xs truncate" title={report.reason}>{report.reason}</p>
                  <p className="text-xs text-muted-foreground truncate max-w-xs">{report.description}</p>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariants[report.status]}>
                    {statusLabels[report.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(report.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/reports/${report.id}`}>
                      <Eye className="h-4 w-4" /> Detaylar
                    </DropdownMenuItem>
                    {report.status === 'pending' && (
                      <>
                        <DropdownMenuItem onClick={() => handleResolve(report.id, 'resolved')}>
                          <CheckCircle className="h-4 w-4" /> Çözüldü İşaretle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleResolve(report.id, 'dismissed')} destructive>
                          <XCircle className="h-4 w-4" /> Reddet
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/users/${report.reportedUserId}`}>
                      <Users className="h-4 w-4" /> Raporu Kullanıcıya Git
                    </DropdownMenuItem>
                    {report.channel && (
                      <DropdownMenuItem onClick={() => window.location.href = `/dashboard/servers/${report.serverId}/channels/${report.channel?.id}`}>
                        <MessageSquare className="h-4 w-4" /> Kanala Git
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => copyReportId(report.id)}>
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
          total={filteredReports.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}