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
import { formatRelativeTime, formatNumber, cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { useSession } from 'next-auth/react'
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

interface UsersResponse {
  users: User[]
  total: number
  page: number
  pageSize: number
}

export function UsersTable() {
  const { data: session } = useSession()
  const [users, setUsers] = React.useState<User[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [total, setTotal] = React.useState(0)

  const [globalSearch, setGlobalSearch] = React.useState('')
  const [filters, setFilters] = React.useState<{ role?: string; status?: string }>({})
  const [sorting, setSorting] = React.useState<{ id: string; desc: boolean }>({ id: 'createdAt', desc: true })
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 20 })
  const [actionLoading, setActionLoading] = React.useState<string | null>(null)
  const fetchUsersRef = React.useRef<() => Promise<void>>()

  React.useEffect(() => {
    let mounted = true

    const fetchUsers = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        params.set('page', pagination.pageIndex.toString())
        params.set('pageSize', pagination.pageSize.toString())
        if (globalSearch) params.set('search', globalSearch)
        params.set('sortBy', sorting.id)
        params.set('sortDesc', sorting.desc.toString())

        const response = await fetch(`/api/users?${params.toString()}`, { credentials: 'include' })
        if (!response.ok) throw new Error('Failed to fetch users')
        const data: UsersResponse = await response.json()

        if (mounted) {
          setUsers(data.users)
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

    fetchUsersRef.current = fetchUsers
    fetchUsers()
    return () => { mounted = false }
  }, [pagination.pageIndex, pagination.pageSize, globalSearch, sorting])

  // Sort users (server-side sorting is done, but we keep this for local fallback)
  const sortedUsers = React.useMemo(() => {
    if (!users.length) return []
    return [...users].sort((a, b) => {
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
  }, [users, sorting])

  // Action handlers
  const handleBan = (userId: string) => {
    if (!session?.user) return
    const reason = prompt('Ban sebebini girin:')
    if (!reason) return

    setActionLoading(userId)
    fetch('/api/moderation/bans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ userId, reason, serverId: undefined }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.ban) {
          toast({ title: 'Başarılı', description: 'Kullanıcı banlandı', variant: 'success' })
          fetchUsersRef.current?.()
        } else {
          toast({ title: 'Hata', description: data.error || 'Banlanamadı', variant: 'destructive' })
        }
      })
      .catch(err => {
        console.error('Ban error:', err)
        toast({ title: 'Hata', description: 'Banlama başarısız', variant: 'destructive' })
      })
      .finally(() => setActionLoading(null))
  }

  const handleUnban = (userId: string) => {
    if (!session?.user) return
    if (!confirm('Bu kullanıcının banını kaldırmak istediğinizden emin misiniz?')) return

    // First need to find the ban ID for this user
    setActionLoading(userId)
    fetch('/api/moderation/bans', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        const userBan = data.bans?.find((b: any) => b.userId === userId && b.active)
        if (!userBan) {
          toast({ title: 'Hata', description: 'Aktif ban bulunamadı', variant: 'destructive' })
          return
        }
        return fetch(`/api/moderation/bans?banId=${userBan.id}`, {
          method: 'DELETE',
          credentials: 'include',
        })
      })
      .then(res => res?.json())
      .then(data => {
        if (data?.success) {
          toast({ title: 'Başarılı', description: 'Ban kaldırıldı', variant: 'success' })
          fetchUsersRef.current?.()
        } else if (data) {
          toast({ title: 'Hata', description: data.error || 'Ban kaldırılamadı', variant: 'destructive' })
        }
      })
      .catch(err => {
        console.error('Unban error:', err)
        toast({ title: 'Hata', description: 'Ban kaldırma başarısız', variant: 'destructive' })
      })
      .finally(() => setActionLoading(null))
  }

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

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        Kullanıcılar yüklenemedi: {error}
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
          {sortedUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                Kullanıcı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            sortedUsers.map(user => (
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
                      <DropdownMenuItem onClick={() => handleBan(user.id)} destructive disabled={actionLoading === user.id}>
                        <Ban className="h-4 w-4" /> {actionLoading === user.id ? 'İşleniyor...' : 'Banla'}
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => handleUnban(user.id)} disabled={actionLoading === user.id}>
                        <UserCheck className="h-4 w-4" /> {actionLoading === user.id ? 'İşleniyor...' : 'Banı Kaldır'}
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
          total={total}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}

function handleEmail(email: string) {
  window.location.href = `mailto:${email}`
}

function copyUserId(userId: string) {
  navigator.clipboard.writeText(userId)
  toast({ title: 'Kopyalandı', description: 'Kullanıcı ID panoya kopyalandı', variant: 'success' })
}

function handleDelete(userId: string) {
  if (confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
    console.log('Delete user:', userId)
    // TODO: Implement delete API call
  }
}