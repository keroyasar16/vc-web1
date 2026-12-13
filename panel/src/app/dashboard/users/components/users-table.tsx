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
  TableCaption,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown'
import { Pagination } from '@/components/ui/pagination'
import { SkeletonTableRow } from '@/components/ui/skeleton'
import { formatRelativeTime, getBadgeVariant, cn, formatNumber } from '@/lib/utils'
import {
  Search,
  Filter,
  MoreHorizontal,
  Ban,
  UserCheck,
  Mail,
  Copy,
  ExternalLink,
  Shield,
  UserX,
  Eye,
  Edit,
  Trash2,
} from 'lucide-react'

interface User {
  id: string
  username: string
  displayName: string
  email: string
  avatar: string
  createdAt: string
  lastSeen?: string
  isOnline: boolean
  isBanned: boolean
  isVerified: boolean
  friendsCount: number
  serversCount: number
  role: 'user' | 'moderator' | 'admin'
}

const mockUsers: User[] = [
  {
    id: 'usr_1',
    username: 'progamer2024',
    displayName: 'ProGamer2024',
    email: 'progamer@example.com',
    avatar: '',
    createdAt: '2024-01-15T10:30:00Z',
    lastSeen: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    isOnline: true,
    isBanned: false,
    isVerified: true,
    friendsCount: 42,
    serversCount: 8,
    role: 'user',
  },
  {
    id: 'usr_2',
    username: 'dev_john',
    displayName: 'John Developer',
    email: 'john@dev.io',
    avatar: '',
    createdAt: '2023-11-20T14:22:00Z',
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isOnline: false,
    isBanned: false,
    isVerified: true,
    friendsCount: 156,
    serversCount: 23,
    role: 'moderator',
  },
  {
    id: 'usr_3',
    username: 'toxicslayer',
    displayName: 'ToxicSlayer',
    email: 'toxic@game.com',
    avatar: '',
    createdAt: '2024-02-01T09:15:00Z',
    lastSeen: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    isOnline: true,
    isBanned: true,
    isVerified: false,
    friendsCount: 3,
    serversCount: 1,
    role: 'user',
  },
  {
    id: 'usr_4',
    username: 'community_mgr',
    displayName: 'Community Manager',
    email: 'cm@vcchats.com',
    avatar: '',
    createdAt: '2023-08-10T16:45:00Z',
    lastSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    isOnline: true,
    isBanned: false,
    isVerified: true,
    friendsCount: 523,
    serversCount: 45,
    role: 'admin',
  },
  {
    id: 'usr_5',
    username: 'newbie_user',
    displayName: 'NewbieUser',
    email: 'newbie@mail.com',
    avatar: '',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    lastSeen: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    isOnline: true,
    isBanned: false,
    isVerified: false,
    friendsCount: 0,
    serversCount: 0,
    role: 'user',
  },
  {
    id: 'usr_6',
    username: 'streamer_live',
    displayName: 'StreamerLive',
    email: 'streamer@twitch.tv',
    avatar: '',
    createdAt: '2023-12-05T11:20:00Z',
    lastSeen: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    isOnline: false,
    isBanned: false,
    isVerified: true,
    friendsCount: 1240,
    serversCount: 12,
    role: 'user',
  },
  {
    id: 'usr_7',
    username: 'bot_account',
    displayName: 'ModerationBot',
    email: 'bot@vcchats.com',
    avatar: '',
    createdAt: '2023-06-01T00:00:00Z',
    lastSeen: new Date().toISOString(),
    isOnline: true,
    isBanned: false,
    isVerified: true,
    friendsCount: 0,
    serversCount: 150,
    role: 'moderator',
  },
  {
    id: 'usr_8',
    username: 'banned_user',
    displayName: 'BannedUser123',
    email: 'banned@example.com',
    avatar: '',
    createdAt: '2024-01-20T13:30:00Z',
    lastSeen: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    isOnline: false,
    isBanned: true,
    isVerified: false,
    friendsCount: 12,
    serversCount: 3,
    role: 'user',
  },
]

export function UsersTable() {
  const [users, setUsers] = React.useState<User[] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [sorting, setSorting] = React.useState<{ id: string; desc: boolean }>({ id: 'createdAt', desc: true })
  const [filters, setFilters] = React.useState<Record<string, string>>({})
  const [globalSearch, setGlobalSearch] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setUsers(mockUsers)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  // Filter users
  const filteredUsers = React.useMemo(() => {
    if (!users) return []
    return users.filter(user => {
      const searchTerm = globalSearch.toLowerCase()
      const matchesSearch =
        user.username.toLowerCase().includes(searchTerm) ||
        user.displayName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.id.toLowerCase().includes(searchTerm)

      const matchesRole = !filters.role || user.role === filters.role
      const matchesStatus = !filters.status ||
        (filters.status === 'online' && user.isOnline) ||
        (filters.status === 'offline' && !user.isOnline) ||
        (filters.status === 'banned' && user.isBanned) ||
        (filters.status === 'verified' && user.isVerified)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, globalSearch, filters])

  // Sort users
  const sortedUsers = React.useMemo(() => {
    if (!filteredUsers.length) return []
    return [...filteredUsers].sort((a, b) => {
      const key = sorting.id as keyof User
      const aVal = a[key]
      const bVal = b[key]
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return sorting.desc ? -1 : 1
      if (bVal == null) return sorting.desc ? 1 : -1
      if (aVal < bVal) return sorting.desc ? 1 : -1
      if (aVal > bVal) return sorting.desc ? -1 : 1
      return 0
    })
  }, [filteredUsers, sorting])

  // Paginate
  const paginatedUsers = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return sortedUsers.slice(start, start + pagination.pageSize)
  }, [sortedUsers, pagination])

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>E-posta</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Arkadaşlar</TableHead>
              <TableHead>Sunucular</TableHead>
              <TableHead>Kayıt Tarihi</TableHead>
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'username', desc: sorting.id === 'username' ? !sorting.desc : true })}
              >
                Kullanıcı {sorting.id === 'username' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'email', desc: sorting.id === 'email' ? !sorting.desc : true })}
              >
                E-posta
              </Button>
            </TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'friendsCount', desc: sorting.id === 'friendsCount' ? !sorting.desc : true })}
              >
                Arkadaşlar
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'serversCount', desc: sorting.id === 'serversCount' ? !sorting.desc : true })}
              >
                Sunucular
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0"
                onClick={() => setSorting({ id: 'createdAt', desc: sorting.id === 'createdAt' ? !sorting.desc : true })}
              >
                Kayıt {sorting.id === 'createdAt' && (sorting.desc ? '↓' : '↑')}
              </Button>
            </TableHead>
            <TableHead className="w-32">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                Kullanıcı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedUsers.map(user => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={user.avatar || undefined}
                      name={user.displayName}
                      size="sm"
                    />
                    <div>
                      <Link
                        href={`/dashboard/users/${user.id}`}
                        className="hover:text-primary transition-colors"
                      >
                        {user.displayName}
                      </Link>
                      <p className="text-xs text-muted-foreground">@{user.username}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <a href={`mailto:${user.email}`} className="text-sm hover:text-primary transition-colors">
                    {user.email}
                  </a>
                </TableCell>
                <TableCell>
                  <Badge variant={
                    user.role === 'admin' ? 'destructive' :
                    user.role === 'moderator' ? 'default' : 'secondary'
                  }>
                    {user.role === 'admin' ? 'Yönetici' : user.role === 'moderator' ? 'Moderatör' : 'Kullanıcı'}
                  </Badge>
                  {user.isVerified && (
                    <Shield className="h-3 w-3 ml-1 text-green-500" />
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'h-2 w-2 rounded-full',
                      user.isOnline ? 'bg-green-500' : 'bg-gray-400'
                    )} />
                    <span className="text-sm">
                      {user.isBanned ? (
                        <Badge variant="destructive">Banlı</Badge>
                      ) : user.isOnline ? (
                        'Çevrimiçi'
                      ) : (
                        <span className="text-muted-foreground">Çevrimdışı</span>
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{formatNumber(user.friendsCount)}</TableCell>
                <TableCell>{formatNumber(user.serversCount)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(user.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/users/${user.id}`}>
                      <Eye className="h-4 w-4" /> Detayları Gör
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = `/dashboard/users/${user.id}/edit`}>
                      <Edit className="h-4 w-4" /> Düzenle
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {!user.isBanned ? (
                      <DropdownMenuItem onClick={() => handleBan(user.id)} destructive>
                        <Ban className="h-4 w-4" /> Banla
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => handleUnban(user.id)}>
                        <UserCheck className="h-4 w-4" /> Banı Kaldır
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => handleEmail(user.email)}>
                      <Mail className="h-4 w-4" /> E-posta Gönder
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => copyUserId(user.id)}>
                      <Copy className="h-4 w-4" /> ID Kopyala
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleDelete(user.id)} destructive>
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
          total={sortedUsers.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}

function handleBan(userId: string) {
  console.log('Ban user:', userId)
  // TODO: Implement ban API call
}

function handleUnban(userId: string) {
  console.log('Unban user:', userId)
}

function handleEmail(email: string) {
  window.location.href = `mailto:${email}`
}

function copyUserId(userId: string) {
  navigator.clipboard.writeText(userId)
  // TODO: Show toast
}

function handleDelete(userId: string) {
  if (confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
    console.log('Delete user:', userId)
    // TODO: Implement delete API call
  }
}