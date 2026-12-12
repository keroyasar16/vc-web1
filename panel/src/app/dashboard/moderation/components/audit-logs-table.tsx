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
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem } from '@/components/ui/dropdown'
import { Pagination } from '@/components/ui/pagination'
import { SkeletonTableRow } from '@/components/ui/skeleton'
import { Avatar } from '@/components/ui/avatar'
import { formatRelativeTime, formatNumber, cn, getBadgeVariant } from '@/lib/utils'
import {
  Search,
  MoreHorizontal,
  FileText,
  Copy,
  Eye,
  Filter,
  User,
  Server,
  Hash,
  MessageSquare,
  Shield,
  Settings,
  Ban,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
  Key,
} from 'lucide-react'

interface AuditLog {
  id: string
  serverId: string
  serverName: string
  userId: string
  userName: string
  userAvatar: string
  action: string
  targetType: 'user' | 'channel' | 'role' | 'server' | 'message'
  targetId: string
  targetName: string
  changes?: Record<string, { old: unknown; new: unknown }>
  reason?: string
  ip?: string
  createdAt: string
}

const actionIcons: Record<string, React.ElementType> = {
  'server_create': Server,
  'server_update': Settings,
  'server_delete': Trash2,
  'channel_create': Hash,
  'channel_update': Edit,
  'channel_delete': Trash2,
  'role_create': Shield,
  'role_update': Key,
  'role_delete': Trash2,
  'user_ban': Ban,
  'user_unban': UserPlus,
  'user_kick': UserMinus,
  'user_timeout': Shield,
  'message_delete': Trash2,
  'message_pin': MessageSquare,
  'permission_update': Key,
}

const actionLabels: Record<string, string> = {
  'server_create': 'Sunucu Oluşturuldu',
  'server_update': 'Sunucu Güncellendi',
  'server_delete': 'Sunucu Silindi',
  'channel_create': 'Kanal Oluşturuldu',
  'channel_update': 'Kanal Güncellendi',
  'channel_delete': 'Kanal Silindi',
  'role_create': 'Rol Oluşturuldu',
  'role_update': 'Rol Güncellendi',
  'role_delete': 'Rol Silindi',
  'user_ban': 'Kullanıcı Banlandı',
  'user_unban': 'Kullanıcı Banı Kaldırıldı',
  'user_kick': 'Kullanıcı Atıldı',
  'user_timeout': 'Kullanıcı Susturuldu',
  'message_delete': 'Mesaj Silindi',
  'message_pin': 'Mesaj Sabitlendi',
  'permission_update': 'İzinler Güncellendi',
}

const mockAuditLogs: AuditLog[] = [
  {
    id: 'aud_1',
    serverId: 'srv_1',
    serverName: 'Gaming Hub',
    userId: 'usr_4',
    userName: 'Community Manager',
    userAvatar: '',
    action: 'channel_create',
    targetType: 'channel',
    targetId: 'ch_new',
    targetName: 'yeni-kanal',
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: 'aud_2',
    serverId: 'srv_1',
    serverName: 'Gaming Hub',
    userId: 'usr_4',
    userName: 'Community Manager',
    userAvatar: '',
    action: 'role_update',
    targetType: 'role',
    targetId: 'role_mod',
    targetName: 'Moderatör',
    changes: { permissions: { old: ['manage_messages'], new: ['manage_messages', 'kick_members'] } },
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'aud_3',
    serverId: 'srv_2',
    serverName: 'Dev Talk',
    userId: 'usr_2',
    userName: 'John Developer',
    userAvatar: '',
    action: 'user_ban',
    targetType: 'user',
    targetId: 'usr_12',
    targetName: 'BadUser',
    reason: 'Spam ve kurallar ihlali',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'aud_4',
    serverId: 'srv_3',
    serverName: 'Anime Lovers',
    userId: 'usr_1',
    userName: 'ProGamer2024',
    userAvatar: '',
    action: 'server_update',
    targetType: 'server',
    targetId: 'srv_3',
    targetName: 'Anime Lovers',
    changes: { name: { old: 'Anime Club', new: 'Anime Lovers' } },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'aud_5',
    serverId: 'srv_1',
    serverName: 'Gaming Hub',
    userId: 'usr_7',
    userName: 'ModerationBot',
    userAvatar: '',
    action: 'message_delete',
    targetType: 'message',
    targetId: 'msg_123',
    targetName: 'Spam mesajı',
    reason: 'Otomatik spam filtresi',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
]

export function AuditLogsTable() {
  const [logs, setLogs] = React.useState<typeof mockAuditLogs | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 15 })
  const [globalSearch, setGlobalSearch] = React.useState('')
  const [actionFilter, setActionFilter] = React.useState('')

  React.useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setLogs(mockAuditLogs)
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const filteredLogs = React.useMemo(() => {
    if (!logs) return []
    const searchTerm = globalSearch.toLowerCase()
    return logs.filter(log => {
      const matchesSearch =
        log.userName.toLowerCase().includes(searchTerm) ||
        log.targetName.toLowerCase().includes(searchTerm) ||
        log.action.toLowerCase().includes(searchTerm) ||
        log.serverName.toLowerCase().includes(searchTerm) ||
        (log.reason?.toLowerCase().includes(searchTerm) ?? false) ||
        log.id.toLowerCase().includes(searchTerm)

      const matchesAction = !actionFilter || log.action === actionFilter

      return matchesSearch && matchesAction
    })
  }, [logs, globalSearch, actionFilter])

  const paginatedLogs = React.useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize
    return filteredLogs.slice(start, start + pagination.pageSize)
  }, [filteredLogs, pagination])

  const allActions = React.useMemo(() => {
    if (!logs) return []
    const actions = [...new Set(logs.map(l => l.action))]
    return actions.sort()
  }, [logs])

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Eylem</TableHead>
              <TableHead>Yapan</TableHead>
              <TableHead>Sunucu</TableHead>
              <TableHead>Hedef</TableHead>
              <TableHead>Değişiklikler</TableHead>
              <TableHead>Tarih</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <SkeletonTableRow key={i} columns={6} />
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
            placeholder="Denetim kaydı ara (kullanıcı, eylem, hedef)..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="Denetim kaydı ara"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="input w-48"
          >
            <option value="">Tüm Eylemler</option>
            {allActions.map(action => (
              <option key={action} value={action}>
                {actionLabels[action] || action}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Eylem</TableHead>
            <TableHead>Yapan</TableHead>
            <TableHead>Sunucu</TableHead>
            <TableHead>Hedef</TableHead>
            <TableHead>Değişiklikler</TableHead>
            <TableHead>Tarih</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedLogs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                Denetim kaydı bulunamadı
              </TableCell>
            </TableRow>
          ) : (
            paginatedLogs.map(log => {
              const ActionIcon = actionIcons[log.action] || FileText
              return (
                <TableRow key={log.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ActionIcon className="h-4 w-4 text-primary" />
                      <span className="text-sm">{actionLabels[log.action] || log.action}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar src={log.userAvatar || undefined} name={log.userName} size="sm" />
                      <Link href={`/dashboard/users/${log.userId}`} className="hover:text-primary text-sm">
                        {log.userName}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/dashboard/servers/${log.serverId}`} className="hover:text-primary text-sm">
                      #{log.serverName}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{log.targetType}</Badge>
                      <Link href={`/dashboard/${log.targetType}s/${log.targetId}`} className="hover:text-primary text-sm">
                        {log.targetName}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    {log.changes ? (
                      <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                        <FileText className="h-4 w-4" />
                      </Button>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatRelativeTime(log.createdAt)}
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
          total={filteredLogs.length}
          onPageChange={page => setPagination(prev => ({ ...prev, pageIndex: page }))}
          onPageSizeChange={pageSize => setPagination(prev => ({ ...prev, pageSize, pageIndex: 0 }))}
        />
      </div>
    </div>
  )
}