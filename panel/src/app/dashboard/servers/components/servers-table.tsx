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

const mockServers: Server[] = [
  {
    id: 'srv_1',
    name: 'Gaming Hub',
    description: 'Tüm oyun severleri için merkezi sunucu',
    icon: '',
    ownerId: 'usr_1',
    ownerName: 'ProGamer2024',
    memberCount: 12450,
    channelCount: 45,
    roleCount: 12,
    textChannels: 28,
    voiceChannels: 12,
    categories: 5,
    createdAt: '2023-08-15T10:30:00Z',
    isVerified: true,
    nsfw: false,
  },
  {
    id: 'srv_2',
    name: 'Dev Talk',
    description: 'Geliştiriciler için kod, teknoloji ve kariyer sohbetleri',
    icon: '',
    ownerId: 'usr_4',
    ownerName: 'Community Manager',
    memberCount: 8920,
    channelCount: 38,
    roleCount: 8,
    textChannels: 25,
    voiceChannels: 8,
    categories: 5,
    createdAt: '2023-10-20T14:22:00Z',
    isVerified: true,
    nsfw: false,
  },
  {
    id: 'srv_3',
    name: 'Anime Lovers',
    description: 'Anime, manga ve Japon kültürü hakkında her şey',
    icon: '',
    ownerId: 'usr_2',
    ownerName: 'John Developer',
    memberCount: 5670,
    channelCount: 32,
    roleCount: 10,
    textChannels: 20,
    voiceChannels: 8,
    categories: 4,
    createdAt: '2024-01-10T09:15:00Z',
    isVerified: false,
    nsfw: false,
  },
  {
    id: 'srv_4',
    name: 'Music Studio',
    description: 'Müzik üreticileri ve sanatçılar için çalışma alanı',
    icon: '',
    ownerId: 'usr_6',
    ownerName: 'StreamerLive',
    memberCount: 3420,
    channelCount: 25,
    roleCount: 6,
    textChannels: 15,
    voiceChannels: 7,
    categories: 3,
    createdAt: '2023-12-05T11:20:00Z',
    isVerified: true,
    nsfw: false,
  },
  {
    id: 'srv_5',
    name: 'Study Group',
    description: 'Öğrenciler için ortak çalışma ve ders paylaşım sunucusu',
    icon: '',
    ownerId: 'usr_5',
    ownerName: 'NewbieUser',
    memberCount: 1890,
    channelCount: 18,
    roleCount: 4,
    textChannels: 12,
    voiceChannels: 4,
    categories: 2,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    isVerified: false,
    nsfw: false,
  },
  {
    id: 'srv_6',
    name: 'NSFW Zone',
    description: 'Yetişkinler için içerik paylaşım sunucusu',
    icon: '',
    ownerId: 'usr_3',
    ownerName: 'ToxicSlayer',
    memberCount: 2340,
    channelCount: 15,
    roleCount: 5,
    textChannels: 10,
    voiceChannels: 3,
    categories: 2,
    createdAt: '2024-02-01T09:15:00Z',
    isVerified: false,
    nsfw: true,
  },
]

export function ServersTable() {
  const [servers, setServers] = React.useState<Server[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = React.useState<{ id: string; desc: boolean }>({ id: 'memberCount', desc: true })
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setServers(mockServers)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredServers = React.useMemo(() => {
    if (!servers) return []
    const searchTerm = globalSearch.toLowerCase()
    return servers.filter(server =>
      server.name.toLowerCase().includes(searchTerm) ||
      server.description.toLowerCase().includes(searchTerm) ||
      server.ownerName.toLowerCase().includes(searchTerm) ||
      server.id.toLowerCase().includes(searchTerm)
    )
  }, [servers, globalSearch])

  const sortedServers = React.useMemo(() => {
    return [...filteredServers].sort((a, b) => {
      const aVal = a[sorting.id as keyof Server]
      const bVal = b[sorting.id as keyof Server]
      if (aVal < bVal) return sorting.desc ? 1 : -1
      if (aVal > bVal) return sorting.desc ? -1 : 1
      return 0
    })
  }, [filteredServers, sorting])

  const paginatedServers = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return sortedServers.slice(start, start + pagination.pageSize)
  }, [sortedServers, pagination])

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
              <TableHead>Oluşturma</TableHead>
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
                Kanallar
              </Button>
            </TableHead>
            <TableHead>Roller</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'createdAt', desc: sorting.id === 'createdAt' ? !sorting.desc : true })}
              >
                Oluşturma {sorting.id === 'createdAt' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedServers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                Sunucu bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedServers.map(server => (
              <TableRow key={server.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Server className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <Link
                        href={`/dashboard/servers/${server.id}`}
                        className="hover:text-primary transition-colors flex items-center gap-2"
                      >
                        {server.name}
                        {server.isVerified && (
                          <span className="text-green-500" title="Doğrulanmış">✓</span>
                        )}
                        {server.nsfw && (
                          <Badge variant="warning" className="text-xs">NSFW</Badge>
                        )}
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
                <TableCell>
                  <span className="font-mono">{formatNumber(server.memberCount)}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{formatNumber(server.textChannels)}</span>
                    <MessageSquare className="h-3 w-3" />
                    <span>{formatNumber(server.voiceChannels)}</span>
                    <Volume2 className="h-3 w-3" />
                    <span>{formatNumber(server.categories)}</span>
                    <Hash className="h-3 w-3" />
                  </div>
                </TableCell>
                <TableCell>{formatNumber(server.roleCount)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(server.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/servers/${server.id}`}>
                        <Eye className="h-4 w-4" /> Detayları Gör
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/servers/${server.id}/edit`}>
                        <Settings className="h-4 w-4" /> Ayarları Düzenle
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/servers/${server.id}/members`}>
                        <Users className="h-4 w-4" /> Üyeleri Yönet
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/servers/${server.id}/channels`}>
                        <Hash className="h-4 w-4" /> Kanalları Yönet
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => copyServerId(server.id)}>
                      <Copy className="h-4 w-4" /> ID Kopyala
                    </DropdownMenuItem>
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
          total={sortedServers.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}

function copyServerId(serverId: string) {
  navigator.clipboard.writeText(serverId)
}

function handleDelete(serverId: string) {
  if (confirm('Bu sunucuyu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz ve tüm veriler silinecektir.')) {
    console.log('Delete server:', serverId)
  }
}