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
  Ban,
  UserCheck,
  Copy,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Shield,
  AlertTriangle,
} from 'lucide-react'

interface Ban {
  id: string
  userId: string
  userName: string
  userAvatar: string
  serverId?: string
  serverName?: string
  moderatorId: string
  moderatorName: string
  reason: string
  expiresAt?: string
  createdAt: string
  active: boolean
}

const mockBans: Ban[] = [
  {
    id: 'ban_1',
    userId: 'usr_3',
    userName: 'ToxicSlayer',
    userAvatar: '',
    serverId: 'srv_1',
    serverName: 'Gaming Hub',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    reason: 'Küfür, spam ve diğer kullanıcıları rahatsız etme',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
  },
  {
    id: 'ban_2',
    userId: 'usr_8',
    userName: 'BannedUser123',
    userAvatar: '',
    serverId: 'srv_2',
    serverName: 'Dev Talk',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    reason: 'Hile kullanımı ve sunucu kurallarını ihlal etme',
    expiresAt: undefined,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
  },
  {
    id: 'ban_3',
    userId: 'usr_9',
    userName: 'SpamBot999',
    userAvatar: '',
    serverId: undefined,
    serverName: undefined,
    moderatorId: 'usr_7',
    moderatorName: 'ModerationBot',
    reason: 'Otomatik spam tespiti - global ban',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
  },
  {
    id: 'ban_4',
    userId: 'usr_10',
    userName: 'OldBannedUser',
    userAvatar: '',
    serverId: 'srv_3',
    serverName: 'Anime Lovers',
    moderatorId: 'usr_2',
    moderatorName: 'John Developer',
    reason: 'Uygunsuz içerik paylaşımı',
    expiresAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    active: false,
  },
]

export function BansTable() {
  const [bans, setBans] = React.useState<Ban[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setBans(mockBans)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredBans = React.useMemo(() => {
    if (!bans) return []
    const searchTerm = globalSearch.toLowerCase()
    return bans.filter(ban =>
      ban.userName.toLowerCase().includes(searchTerm) ||
      ban.reason.toLowerCase().includes(searchTerm) ||
      ban.moderatorName.toLowerCase().includes(searchTerm) ||
      (ban.serverName?.toLowerCase().includes(searchTerm) ?? false) ||
      ban.id.toLowerCase().includes(searchTerm)
    )
  }, [bans, globalSearch])

  const paginatedBans = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredBans.slice(start, start + pagination.pageSize)
  }, [filteredBans, pagination])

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
        <Button className="sm:ml-auto">
          <AlertTriangle className="h-4 w-4 mr-2" />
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
          {paginatedBans.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Ban kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedBans.map(ban => {
              const isExpired = ban.expiresAt && new Date(ban.expiresAt).getTime() < Date.now()
              const isPermanent = !ban.expiresAt
              const timeLeft = ban.expiresAt
                ? Math.max(0, new Date(ban.expiresAt).getTime() - Date.now())
                : null

              return (
                <TableRow key={ban.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar src={ban.userAvatar || undefined} name={ban.userName} size="sm" />
                      <div>
                        <Link href={`/dashboard/users/${ban.userId}`} className="hover:text-primary">
                          {ban.userName}
                        </Link>
                        <p className="text-xs text-muted-foreground">{ban.userId}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {ban.serverName ? (
                      <Link href={`/dashboard/servers/${ban.serverId}`} className="hover:text-primary">
                        #{ban.serverName}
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
                      {ban.moderatorName}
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
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/moderation/bans/${ban.id}`}>
                          <Eye className="h-4 w-4" /> Detaylar
                        </Link>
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

function handleUnban(banId: string) {
  if (confirm('Bu banı kaldırmak istediğinizden emin misiniz?')) {
    console.log('Unban:', banId)
  }
}

function handleExtend(banId: string) {
  console.log('Extend ban:', banId)
}

function copyBanId(banId: string) {
  navigator.clipboard.writeText(banId)
}