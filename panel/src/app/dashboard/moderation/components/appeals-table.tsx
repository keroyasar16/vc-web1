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
  AlertTriangle,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  Users,
  Shield,
  Gavel,
} from 'lucide-react'

interface Appeal {
  id: string
  banId: string
  userId: string
  userName: string
  userAvatar: string
  reason: string
  status: 'pending' | 'approved' | 'denied'
  moderatorId?: string
  moderatorName?: string
  moderatorNote?: string
  createdAt: string
  resolvedAt?: string
  banReason: string
  banServerName?: string
}

const mockAppeals = [
  {
    id: 'apl_1',
    banId: 'ban_1',
    userId: 'usr_3',
    userName: 'ToxicSlayer',
    userAvatar: '',
    reason: 'Küfür etmediğimi düşünüyorum, sadece sohbet ediyordum. Yanlış anlaşıldı.',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    banReason: 'Küfür, spam ve diğer kullanıcıları rahatsız etme',
    banServerName: 'Gaming Hub',
  },
  {
    id: 'apl_2',
    banId: 'ban_2',
    userId: 'usr_8',
    userName: 'BannedUser123',
    userAvatar: '',
    reason: 'Hile kullanmadım, sadece iyi bir oyuncuum. Ban yanlış.',
    status: 'pending',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    banReason: 'Hile kullanımı ve sunucu kurallarını ihlal etme',
    banServerName: 'Dev Talk',
  },
  {
    id: 'apl_3',
    banId: 'ban_3',
    userId: 'usr_9',
    userName: 'SpamBot999',
    userAvatar: '',
    reason: 'Ben bot değilim, gerçek bir kullanıcıyım.',
    status: 'denied',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorNote: 'Otomatik sistem tespiti doğrulandı, itiraz reddedildi.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    banReason: 'Otomatik spam tespiti - global ban',
    banServerName: 'Global',
  },
  {
    id: 'apl_4',
    banId: 'ban_4',
    userId: 'usr_10',
    userName: 'OldBannedUser',
    userAvatar: '',
    reason: 'Üzgünüm, tekrar etmeyeceğim. İkinci şans isterim.',
    status: 'approved',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorNote: 'İtiraz kabul edildi, ban kaldırıldı.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    banReason: 'Uygunsuz içerik paylaşımı',
    banServerName: 'Anime Lovers',
  },
]

export function AppealsTable() {
  const [appeals, setAppeals] = React.useState<typeof mockAppeals | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [statusFilter, setStatusFilter] = React.useState('')
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setAppeals(mockAppeals)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredAppeals = React.useMemo(() => {
    if (!appeals) return []
    const searchTerm = globalSearch.toLowerCase()
    return appeals.filter(appeal => {
      const matchesSearch =
        appeal.userName.toLowerCase().includes(searchTerm) ||
        appeal.reason.toLowerCase().includes(searchTerm) ||
        appeal.banReason.toLowerCase().includes(searchTerm) ||
        (appeal.banServerName?.toLowerCase().includes(searchTerm) ?? false) ||
        appeal.id.toLowerCase().includes(searchTerm)

      const matchesStatus = !statusFilter || appeal.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appeals, globalSearch, statusFilter])

  const paginatedAppeals = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredAppeals.slice(start, start + pagination.pageSize)
  }, [filteredAppeals, pagination])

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

  const statusLabels = {
    pending: 'Bekliyor',
    approved: 'Kabul Edildi',
    denied: 'Reddedildi',
  }

  const statusVariants = {
    pending: 'warning',
    approved: 'success',
    denied: 'destructive',
  } as const satisfies Record<Appeal['status'], 'warning' | 'success' | 'destructive'>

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
          {paginatedAppeals.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                İtiraz kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedAppeals.map(appeal => (
              <TableRow key={appeal.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar src={appeal.userAvatar || undefined} name={appeal.userName} size="sm" />
                    <div>
                      <Link href={`/dashboard/users/${appeal.userId}`} className="hover:text-primary">
                        {appeal.userName}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="max-w-xs truncate" title={appeal.banReason}>{appeal.banReason}</p>
                </TableCell>
                <TableCell>
                  <p className="max-w-xs truncate" title={appeal.reason}>{appeal.reason}</p>
                </TableCell>
                <TableCell>
                  {appeal.banServerName ? (
                    <Link href={`/dashboard/servers/${appeal.banId}`} className="hover:text-primary">
                      #{appeal.banServerName}
                    </Link>
                  ) : (
                    <Badge variant="destructive">Global</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariants[appeal.status as keyof typeof statusVariants]}>
                    {statusLabels[appeal.status as keyof typeof statusLabels]}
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
                        <DropdownMenuItem onClick={() => handleApprove(appeal.id)}>
                          <CheckCircle className="h-4 w-4" /> Kabul Et
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeny(appeal.id)} destructive>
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

function handleApprove(appealId: string) { console.log('Approve:', appealId) }
function handleDeny(appealId: string) { console.log('Deny:', appealId) }
function copyAppealId(appealId: string) { navigator.clipboard.writeText(appealId) }