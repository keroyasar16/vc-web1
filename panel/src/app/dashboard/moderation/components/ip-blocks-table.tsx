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
import { toast } from '@/components/ui/toast'

interface IpBlock {
  id: string
  ip: string
  reason: string
  moderatorId: string
  moderator?: { id: string; username: string; displayName: string; avatar: string } | null
  expiresAt?: string
  createdAt: string
  active: boolean
  isExpired: boolean
  eventCount: number
  lastEvent?: string
}

interface IpBlockResponse {
  blocks: IpBlock[]
}

export function IpBlocksTable() {
  const [blocks, setBlocks] = React.useState<IpBlock[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [globalSearch, setGlobalSearch] = React.useState('')

  const fetchBlocks = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/moderation/ip-blocks', { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch IP blocks')
      const data: IpBlockResponse = await res.json()
      setBlocks(data.blocks)
    } catch (error) {
      console.error('[IpBlocksTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'IP engellemeleri yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchBlocks()
  }, [fetchBlocks])

  const filteredBlocks = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return blocks.filter(block =>
      block.ip.toLowerCase().includes(searchTerm) ||
      block.reason.toLowerCase().includes(searchTerm) ||
      block.moderator?.displayName?.toLowerCase().includes(searchTerm) ||
      block.moderator?.username?.toLowerCase().includes(searchTerm) ||
      block.id.toLowerCase().includes(searchTerm)
    )
  }, [blocks, globalSearch])

  const paginatedBlocks = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredBlocks.slice(start, start + pagination.pageSize)
  }, [filteredBlocks, pagination])

  const handleUnblock = async (ip: string) => {
    if (!confirm(`IP adresi "${ip}" engellemesini kaldırmak istediğinizden emin misiniz?`)) return
    try {
      const res = await fetch(`/api/moderation/ip-blocks?ip=${encodeURIComponent(ip)}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to unblock IP')
      }
      toast({ title: 'Başarılı', description: 'IP engellemesi kaldırıldı' })
      fetchBlocks()
    } catch (error) {
      console.error('[IpBlocksTable] Unblock error:', error)
      toast({ title: 'Hata', description: 'IP engellemesi kaldırılamadı', variant: 'destructive' })
    }
  }

  const handleExtend = (blockId: string) => {
    toast({ title: 'Bilgi', description: 'Süre uzatma özelliği yakında eklenecek' })
  }

  const copyIp = (ip: string) => {
    navigator.clipboard.writeText(ip)
    toast({ title: 'Kopyalandı', description: 'IP adresi panoya kopyalandı' })
  }

  const handleCreateIpBlock = async () => {
    const ip = prompt('IP Adresi:')
    if (!ip) return
    const reason = prompt('Sebep:')
    if (!reason) return

    const expiresAt = prompt('Bitiş tarihi (ISO format, örn: 2024-12-31T23:59:59.000Z) - Boş bırakılırsa sınırsız:') || undefined

    try {
      const res = await fetch('/api/moderation/ip-blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, reason, expiresAt }),
        credentials: 'include',
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to block IP')
      }
      toast({ title: 'Başarılı', description: 'IP engellendi' })
      fetchBlocks()
    } catch (error) {
      console.error('[IpBlocksTable] Create error:', error)
      toast({ title: 'Hata', description: 'IP engellenemedi', variant: 'destructive' })
    }
  }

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
        <Button className="sm:ml-auto" onClick={handleCreateIpBlock}>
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
              const isExpired = block.isExpired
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
                      <Avatar src={block.moderator?.avatar || undefined} name={block.moderator?.username || block.moderator?.displayName || 'Bilinmiyor'} size="sm" />
                      <Link href={`/dashboard/users/${block.moderatorId}`} className="hover:text-primary text-sm">
                        {block.moderator?.displayName || block.moderator?.username || 'Bilinmiyor'}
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
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem onClick={() => window.location.href = `/dashboard/moderation/ip-blocks/${block.id}`}>
                        <Eye className="h-4 w-4" /> Detaylar
                      </DropdownMenuItem>
                      {block.active && !isExpired && (
                        <DropdownMenuItem onClick={() => handleUnblock(block.ip)}>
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