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
  CheckCircle,
  XCircle,
  WifiOff,
  Megaphone,
} from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface AuditLog {
  id: string
  action: string
  moderatorId: string
  moderator?: { id: string; username: string; displayName: string; avatar: string } | null
  targetId: string
  targetName?: string
  targetType: 'user' | 'channel' | 'role' | 'server' | 'message'
  serverId?: string
  server?: { id: string; name: string; icon: string } | null
  details?: Record<string, unknown>
  createdAt: string
}

interface AuditLogResponse {
  logs: AuditLog[]
  total: number
  page: number
  pageSize: number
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
  'ban_user': Ban,
  'unban_user': UserPlus,
  'resolve_report': CheckCircle,
  'dismiss_report': XCircle,
  'approve_appeal': CheckCircle,
  'deny_appeal': XCircle,
  'create_announcement': Megaphone,
  'block_ip': WifiOff,
  'unblock_ip': WifiOff,
  'toggle_emergency_mode': Settings,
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
  'ban_user': 'Kullanıcı Banlandı',
  'unban_user': 'Kullanıcı Banı Kaldırıldı',
  'resolve_report': 'Rapor Çözüldü',
  'dismiss_report': 'Rapor Reddedildi',
  'approve_appeal': 'İtiraz Kabul Edildi',
  'deny_appeal': 'İtiraz Reddedildi',
  'create_announcement': 'Duyuru Oluşturuldu',
  'block_ip': 'IP Engellendi',
  'unblock_ip': 'IP Engellemesi Kaldırıldı',
  'toggle_emergency_mode': 'Acil Durum Modu Değiştirildi',
}

export function AuditLogsTable() {
  const [logs, setLogs] = React.useState<AuditLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 15 })
  const [globalSearch, setGlobalSearch] = React.useState('')
  const [actionFilter, setActionFilter] = React.useState('')
  const [serverId, setServerId] = React.useState<string | undefined>()

  const fetchLogs = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(pagination.pageIndex))
      params.set('pageSize', String(pagination.pageSize))
      if (serverId) params.set('serverId', serverId)
      const res = await fetch(`/api/moderation/audit?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch audit logs')
      const data: AuditLogResponse = await res.json()
      setLogs(data.logs)
    } catch (error) {
      console.error('[AuditLogsTable] Fetch error:', error)
      toast({ title: 'Hata', description: 'Denetim kayıtları yüklenemedi', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, serverId])

  React.useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const filteredLogs = React.useMemo(() => {
    const searchTerm = globalSearch.toLowerCase()
    return logs.filter(log => {
      const matchesSearch =
        log.moderator?.username?.toLowerCase().includes(searchTerm) ||
        log.moderator?.displayName?.toLowerCase().includes(searchTerm) ||
        log.targetName?.toLowerCase().includes(searchTerm) ||
        log.action.toLowerCase().includes(searchTerm) ||
        log.server?.name?.toLowerCase().includes(searchTerm) ||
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
                      <Avatar src={log.moderator?.avatar || undefined} name={log.moderator?.username || log.moderator?.displayName || 'Bilinmiyor'} size="sm" />
                      <Link href={`/dashboard/users/${log.moderatorId}`} className="hover:text-primary text-sm">
                        {log.moderator?.displayName || log.moderator?.username || 'Bilinmiyor'}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    {log.server ? (
                      <Link href={`/dashboard/servers/${log.server.id}`} className="hover:text-primary text-sm">
                        #{log.server.name}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground text-sm">Global</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{log.targetType}</Badge>
                      {log.targetName && (
                        <Link href={`/dashboard/${log.targetType}s/${log.targetId}`} className="hover:text-primary text-sm">
                          {log.targetName}
                        </Link>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {log.details ? (
                      <Button variant="ghost" size="icon" className="h-8 w-8 p-0" onClick={() => showDetails(log.details)}>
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

function showDetails(details: Record<string, unknown> | undefined) {
  if (details) alert(JSON.stringify(details, null, 2))
}