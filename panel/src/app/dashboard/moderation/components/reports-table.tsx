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
  Flag,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  Edit,
  MessageSquare,
  Users,
  Shield,
  AlertTriangle,
} from 'lucide-react'

interface Report {
  id: string
  reporterId: string
  reporterName: string
  reporterAvatar: string
  reportedId: string
  reportedName: string
  reportedAvatar: string
  serverId?: string
  serverName?: string
  channelId?: string
  channelName?: string
  messageId?: string
  reason: string
  description: string
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed'
  moderatorId?: string
  moderatorName?: string
  moderatorNote?: string
  createdAt: string
  resolvedAt?: string
}

const mockReports: Report[] = [
  {
    id: 'rpt_1',
    reporterId: 'usr_1',
    reporterName: 'ProGamer2024',
    reporterAvatar: '',
    reportedId: 'usr_3',
    reportedName: 'ToxicSlayer',
    reportedAvatar: '',
    serverId: 'srv_1',
    serverName: 'Gaming Hub',
    channelId: 'ch_1',
    channelName: 'general-chat',
    reason: 'Spam ve flood',
    description: 'Kullanıcı son 5 dakikada 50+ mesaj gönderdi, sohbeti bozuyor',
    status: 'pending',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'rpt_2',
    reporterId: 'usr_2',
    reporterName: 'John Developer',
    reporterAvatar: '',
    reportedId: 'usr_9',
    reportedName: 'SpamBot999',
    reportedAvatar: '',
    serverId: 'srv_2',
    serverName: 'Dev Talk',
    channelId: 'ch_5',
    channelName: 'code-help',
    reason: 'Otomatik bot mesajları',
    description: 'Kullanıcı sürekli aynı mesajı tekrar ediyor, muhtemel bot',
    status: 'reviewing',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: 'rpt_3',
    reporterId: 'usr_5',
    reporterName: 'NewbieUser',
    reporterAvatar: '',
    reportedId: 'usr_10',
    reportedName: 'OldBannedUser',
    reportedAvatar: '',
    serverId: 'srv_3',
    serverName: 'Anime Lovers',
    reason: 'Uygunsuz içerik',
    description: 'Profil resmi ve bannerında uygunsuz görseller var',
    status: 'resolved',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorNote: 'Profil resmi ve banner kaldırıldı, kullanıcı uyarıldı',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'rpt_4',
    reporterId: 'usr_6',
    reporterName: 'StreamerLive',
    reporterAvatar: '',
    reportedId: 'usr_11',
    reportedName: 'HarasserUser',
    reportedAvatar: '',
    serverId: 'srv_4',
    serverName: 'Music Studio',
    reason: 'Taciz ve tehdit',
    description: 'Özel mesajlarda sürekli rahatsız edici mesajlar gönderiyor',
    status: 'dismissed',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorNote: 'Yetersiz kanıt, her iki taraf da uyarıldı',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export function ReportsTable() {
  const [reports, setReports] = React.useState<Report[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [statusFilter, setStatusFilter] = React.useState('')
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setReports(mockReports)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredReports = React.useMemo(() => {
    if (!reports) return []
    const searchTerm = globalSearch.toLowerCase()
    return reports.filter(report => {
      const matchesSearch =
        report.reporterName.toLowerCase().includes(searchTerm) ||
        report.reportedName.toLowerCase().includes(searchTerm) ||
        report.reason.toLowerCase().includes(searchTerm) ||
        report.description.toLowerCase().includes(searchTerm) ||
        (report.serverName?.toLowerCase().includes(searchTerm) ?? false) ||
        report.id.toLowerCase().includes(searchTerm)

      const matchesStatus = !statusFilter || report.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [reports, globalSearch, statusFilter])

  const paginatedReports = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredReports.slice(start, start + pagination.pageSize)
  }, [filteredReports, pagination])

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
          {paginatedReports.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Rapor bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedReports.map(report => (
              <TableRow key={report.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={report.reporterAvatar || undefined} name={report.reporterName} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${report.reporterId}`} className="hover:text-primary">
                        {report.reporterName}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={report.reportedAvatar || undefined} name={report.reportedName} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${report.reportedId}`} className="hover:text-primary">
                        {report.reportedName}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    {report.serverName && (
                      <Link href={`/dashboard/servers/${report.serverId}`} className="hover:text-primary text-sm">
                        #{report.serverName}
                      </Link>
                    )}
                    {report.channelName && (
                      <p className="text-xs text-muted-foreground">#{report.channelName}</p>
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
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/moderation/reports/${report.id}`}>
                        <Eye className="h-4 w-4" /> Detaylar
                      </Link>
                    </DropdownMenuItem>
                    {report.status === 'pending' && (
                      <>
                        <DropdownMenuItem onClick={() => handleReview(report.id)}>
                          <Shield className="h-4 w-4" /> İncelemeye Al
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleResolve(report.id)}>
                          <CheckCircle className="h-4 w-4" /> Çözüldü İşaretle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDismiss(report.id)} destructive>
                          <XCircle className="h-4 w-4" /> Reddet
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/users/${report.reportedId}`}>
                        <Users className="h-4 w-4" /> Raporu Kullanıcıya Git
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      {report.messageId && (
                        <Link href={`/dashboard/messages/${report.messageId}`}>
                          <MessageSquare className="h-4 w-4" /> Mesaja Git
                        </Link>
                      )}
                    </DropdownMenuItem>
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

function handleReview(reportId: string) { console.log('Review:', reportId) }
function handleResolve(reportId: string) { console.log('Resolve:', reportId) }
function handleDismiss(reportId: string) { console.log('Dismiss:', reportId) }
function copyReportId(reportId: string) { navigator.clipboard.writeText(reportId) }