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
  Filter,
  MoreHorizontal,
  Ban,
  Users,
  Hash,
  Settings,
  Eye,
  Edit,
  Trash2,
  Copy,
  Server,
  MessageSquare,
  Volume2,
  AlertTriangle,
  Shield,
} from 'lucide-react'

interface Server {
  id: string
  name: string
  description: string
  icon: string
  ownerId: string
  ownerName: string
  memberCount: number
  channelCount: number
  roleCount: number
  textChannels: number
  voiceChannels: number
  categories: number
  createdAt: string
  isVerified: boolean
  nsfw: boolean
}

interface ServersResponse {
  servers: Server[]
  total: number
  page: number
  pageSize: number
}

export function ServersTable() {
  const [servers, setServers] = React.useState<Server[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [total, setTotal] = React.useState(0)

  const [globalSearch, setGlobalSearch] = React.useState('')
  const [filters, setFilters] = React.useState<{ status?: string }>({})
  const [sorting, setSorting] = React.useState<{ id: string; desc: boolean }>({ id: 'createdAt', desc: true })
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 20 })

  React.useEffect(() => {
    let mounted = true

    async function fetchServers() {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        params.set('page', pagination.pageIndex.toString())
        params.set('pageSize', pagination.pageSize.toString())
        if (globalSearch) params.set('search', globalSearch)

        const response = await fetch(`/api/servers?${params.toString()}`, { credentials: 'include' })
        if (!response.ok) throw new Error('Failed to fetch servers')
        const data: ServersResponse = await response.json()

        if (mounted) {
          setServers(data.servers)
          setTotal(data.total)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Error')
          setLoading(false)
        }
      }
    }

    fetchServers()
    return () => { mounted = false }
  }, [pagination.pageIndex, pagination.pageSize, globalSearch])

  // Sort servers
  const sortedServers = React.useMemo(() => {
    if (!servers.length) return []
    return [...servers].sort((a, b) => {
      const key = sorting.id as keyof Server
      const aVal = a[key]
      const bVal = b[key]
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return sorting.desc ? -1 : 1
      if (bVal == null) return sorting.desc ? 1 : -1
      if (aVal < bVal) return sorting.desc ? 1 : -1
      if (aVal > bVal) return sorting.desc ? -1 : 1
      return 0
    })
  }, [servers, sorting])

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sunucu</TableHead>
              <TableHead>Sahip</TableHead>
              <TableHead>Üyeler</TableHead>
              <TableHead>Kanallar</TableHead>
              <TableHead>Roller</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Oluşturulma</TableHead>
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

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        Sunucular yüklenemedi: {error}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'name', desc: sorting.id === 'name' ? !sorting.desc : true })}
              >
                Sunucu {sorting.id === 'name' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead>Sahip</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'memberCount', desc: sorting.id === 'memberCount' ? !sorting.desc : true })}
              >
                Üyeler {sorting.id === 'memberCount' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'channelCount', desc: sorting.id === 'channelCount' ? !sorting.desc : true })}
              >
                Kanallar {sorting.id === 'channelCount' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead>Roller</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'createdAt', desc: sorting.id === 'createdAt' ? !sorting.desc : true })}
              >
                Oluşturulma {sorting.id === 'createdAt' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedServers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                Sunucu bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            sortedServers.map(server => (
              <TableRow key={server.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={server.icon || undefined}
                      name={server.name}
                      size="sm"
                    />
                    <div>
                      <Link
                        href={`/dashboard/servers/${server.id}`}
                        className="hover:text-primary transition-colors"
                      >
                        {server.name}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate max-w-xs">{server.description}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar name={server.ownerName} size="sm" />
                    <span className="text-sm">{server.ownerName}</span>
                  </div>
                </TableCell>
                <TableCell>{formatNumber(server.memberCount)}</TableCell>
                <TableCell>{formatNumber(server.channelCount)}</TableCell>
                <TableCell>{formatNumber(server.roleCount)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {server.isVerified && (
                      <Badge variant="success" className="gap-1">
                        <Shield className="h-3 w-3" /> Doğrulanmış
                      </Badge>
                    )}
                    {server.nsfw && (
                      <Badge variant="warning" className="gap-1">
                        <AlertTriangle className="h-3 w-3" /> NSFW
                      </Badge>
                    )}
                    {!server.isVerified && !server.nsfw && (
                      <span className="text-sm text-muted-foreground">Normal</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(server.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/servers/${server.id}`}>
                      <Eye className="h-4 w-4" /> Detayları Gör
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/servers/${server.id}/edit`}>
                      <Edit className="h-4 w-4" /> Düzenle
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => copyServerId(server.id)}>
                      <Copy className="h-4 w-4" /> ID Kopyala
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleDelete(server.id)} destructive>
                      <Trash2 className="h-4 w-4" /> Sil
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
          total={total}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}

function copyServerId(serverId: string) {
  navigator.clipboard.writeText(serverId)
  // TODO: Show toast
}

function handleDelete(serverId: string) {
  if (confirm('Bu sunucuyu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
    console.log('Delete server:', serverId)
    // TODO: Implement delete API call
  }
}