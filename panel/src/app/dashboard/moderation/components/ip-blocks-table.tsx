'use client'

import * as React from 'react'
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
  WifiOff,
  Copy,
  Eye,
  Shield,
  User,
  CheckCircle,
  XCircle,
  Plus,
  AlertTriangle,
} from 'lucide-react'

interface IpBlock {
  id: string
  ip: string
  reason: string
  moderatorId: string
  moderatorName: string
  moderatorAvatar: string
  expiresAt?: string
  createdAt: string
  active: boolean
  eventCount: number
  lastEvent?: string
}

const mockIpBlocks: IpBlock[] = [
  {
    id: 'ipb_1',
    ip: '192.168.1.100',
    reason: 'Brute force giriş denemeleri (50+ başarısız giriş)',
    moderatorId: 'usr_7',
    moderatorName: 'ModerationBot',
    moderatorAvatar: '',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    active: true,
    eventCount: 53,
    lastEvent: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'ipb_2',
    ip: '10.0.0.55',
    reason: 'Spam botu tespiti - otomatik engelleme',
    moderatorId: 'usr_7',
    moderatorName: 'ModerationBot',
    moderatorAvatar: '',
    expiresAt: undefined,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
    eventCount: 127,
    lastEvent: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ipb_3',
    ip: '172.16.0.200',
    reason: 'DDoS denemesi - manuel engelleme',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorAvatar: '',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
    eventCount: 8,
    lastEvent: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ipb_4',
    ip: '203.0.113.42',
    reason: 'Şüpheli kayıt aktivitesi (1 saatte 20+ hesap)',
    moderatorId: 'usr_4',
    moderatorName: 'Community Manager',
    moderatorAvatar: '',
    expiresAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    active: false,
    eventCount: 23,
    lastEvent: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export function IpBlocksTable() {
  const [blocks, setBlocks] = React.useState<typeof mockIpBlocks | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setBlocks(mockIpBlocks)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredBlocks = React.useMemo(() => {
    if (!blocks) return []
    const searchTerm = globalSearch.toLowerCase()
    return blocks.filter(block =>
      block.ip.includes(searchTerm) ||
      block.reason.toLowerCase().includes(searchTerm) ||
      block.moderatorName.toLowerCase().includes(searchTerm) ||
      block.id.toLowerCase().includes(searchTerm)
    )
  }, [blocks, globalSearch])

  const paginatedBlocks = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredBlocks.slice(start, start + pagination.pageSize)
  }, [filteredBlocks, pagination])

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>IP Adresi</TableHead>
              <TableHead>Sebep</TableHead>
              <TableHead>Moderatör</TableHead>
              <TableHead>Süre</TableHead>
              <TableHead>Olay Sayısı</TableHead>
              <TableHead>Son Olay</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="w-32">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <SkeletonTableRow key={i} columns={8} />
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
            placeholder="IP engelleme ara (IP, sebep, moderatör)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="IP engelleme ara"
          />
        </div>
        <Button className="sm:ml-auto">
          <Plus className="h-4 w-4 mr-2" />
          IP Engelle
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>IP Adresi</TableHead>
            <TableHead>Sebep</TableHead>
            <TableHead>Moderatör</TableHead>
            <TableHead>Süre</TableHead>
            <TableHead>Olay Sayısı</TableHead>
            <TableHead>Son Olay</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedBlocks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                IP engelleme kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedBlocks.map(block => {
              const isExpired = block.expiresAt && new Date(block.expiresAt).getTime() < Date.now()
              const isPermanent = !block.expiresAt

              return (
                <TableRow key={block.id}>
                  <TableCell>
                    <code className="font-mono text-sm">{block.ip}</code>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-xs truncate" title={block.reason}>{block.reason}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar src={block.moderatorAvatar || undefined} name={block.moderatorName} size="sm" />
                      <Link href={`/dashboard/users/${block.moderatorId}`} className="hover:text-primary text-sm">
                        {block.moderatorName}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {isPermanent ? (
                        <Badge variant="destructive">Sınırsız</Badge>
                      ) : isExpired ? (
                        <Badge variant="secondary">Süresi doldu</Badge>
                      ) : (
                        <>
                          <AlertTriangle className="h-3 w-3 text-yellow-500" />
                          <span className="text-sm">{formatRelativeTime(block.expiresAt!)} kaldı</span>
                        </>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono">{formatNumber(block.eventCount)}</span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {block.lastEvent ? formatRelativeTime(block.lastEvent) : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(
                      block.active ? (isExpired ? 'inactive' : 'active') : 'inactive'
                    )}>
                      {block.active ? (isExpired ? 'Süresi Doldu' : 'Aktif') : 'Kaldırıldı'}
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
                        <Link href={`/dashboard/moderation/ip-blocks/${block.id}`}>
                          <Eye className="h-4 w-4" /> Detaylar
                        </Link>
                      </DropdownMenuItem>
                      {block.active && !isExpired && (
                        <DropdownMenuItem onClick={() => handleUnblock(block.id)}>
                          <CheckCircle className="h-4 w-4" /> Engellemeyi Kaldır
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleExtend(block.id)}>
                        <Shield className="h-4 w-4" /> Süre Uzat
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => copyIp(block.ip)}>
                        <Copy className="h-4 w-4" /> IP Kopyala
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
          total={filteredBlocks.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}

function handleUnblock(id: string) { console.log('Unblock IP:', id) }
function handleExtend(id: string) { console.log('Extend IP block:', id) }
function copyIp(ip: string) { navigator.clipboard.writeText(ip) }