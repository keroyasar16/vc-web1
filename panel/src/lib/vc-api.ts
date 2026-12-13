import fs from 'fs/promises'
import path from 'path'
import { VCStore, VCUser, VCServer, VCChannel, VCRole, VCServerMember, VCInvite, VCMessage, VCBan, VCReport, VCAppeal, VCAnnouncement, VCAuditLog, VCFriendRequest, VCNotification, VCDirectMessage, VCGroupDM } from '@/types'

// Server-side only: direct file access to store.json
// Client-side: API routes that proxy to server

const STORE_PATH = process.env.VC_STORE_PATH || path.join(process.cwd(), '..', 'data', 'store.json')
const VC_SERVER_URL = process.env.VC_SERVER_URL || 'http://localhost:3000'

let storeCache: VCStore | null = null
let cacheTimestamp = 0
const CACHE_TTL = 5000 // 5 seconds

async function loadStore(force = false): Promise<VCStore> {
  const now = Date.now()
  if (!force && storeCache && now - cacheTimestamp < CACHE_TTL) {
    return storeCache!
  }

  try {
    const data = await fs.readFile(STORE_PATH, 'utf-8')
    storeCache = JSON.parse(data)
    cacheTimestamp = now
    return storeCache!
  } catch (error) {
    console.error('[VC-API] Failed to load store:', error)
    // Return empty store structure
    const emptyStore: VCStore = {
      users: [],
      servers: [],
      sessions: [],
      messages: [],
      directMessages: [],
      groupDms: [],
      notifications: [],
      friendRequests: [],
      passwordResets: [],
      control: {
        bans: [],
        audit: [],
        reports: [],
        appeals: [],
        announcements: [],
        emergency: { registration: false, serverCreation: false },
        ipEvents: [],
        ipBlocks: [],
      },
    }
    return emptyStore
  }
}

async function writeStore(store: VCStore): Promise<void> {
  try {
    // Use atomic write: write to temp file then rename
    const tempPath = STORE_PATH + '.tmp'
    await fs.writeFile(tempPath, JSON.stringify(store, null, 2), 'utf-8')
    await fs.rename(tempPath, STORE_PATH)
    // Update cache after successful write
    storeCache = store
    cacheTimestamp = Date.now()
  } catch (error) {
    console.error('[VC-API] Failed to write store:', error)
    throw error
  }
}

function saveStore(store: VCStore): void {
  storeCache = store
  cacheTimestamp = Date.now()
}

// ==================== USER QUERIES ====================

export async function getUsers(): Promise<VCUser[]> {
  const store = await loadStore()
  return store.users.map(user => ({
    ...user,
    password: undefined, // Never expose password hash
  }))
}

export async function getUserById(id: string): Promise<VCUser | null> {
  const store = await loadStore()
  const user = store.users.find(u => u.id === id)
  if (!user) return null
  return user
}

export async function getUserByEmail(email: string): Promise<VCUser | null> {
  const store = await loadStore()
  const user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase())
  if (!user) return null
  return user
}

export async function getUsersPaginated(
  page = 0,
  pageSize = 20,
  search?: string,
  sortBy = 'createdAt',
  sortDesc = true
): Promise<{ users: VCUser[]; total: number }> {
  const store = await loadStore()
  let users = store.users.map((u: any) => u)

  if (search) {
    const s = search.toLowerCase()
    users = users.filter(u =>
      u.username.toLowerCase().includes(s) ||
      u.displayName.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s)
    )
  }

  users.sort((a, b) => {
    const aVal = a[sortBy as keyof VCUser]
    const bVal = b[sortBy as keyof VCUser]
    if (aVal < bVal) return sortDesc ? 1 : -1
    if (aVal > bVal) return sortDesc ? -1 : 1
    return 0
  })

  const total = users.length
  const start = page * pageSize
  return { users: users.slice(start, start + pageSize), total }
}

export async function getOnlineUsers(): Promise<VCUser[]> {
  const store = await loadStore()
  const sessionUserIds = new Set(store.sessions.map(s => s.userId))
  return store.users
    .filter(u => sessionUserIds.has(u.id))
    .map((u: any) => u)
}

// ==================== SERVER QUERIES ====================

export async function getServers(): Promise<VCServer[]> {
  const store = await loadStore()
  return store.servers
}

export async function getServerById(id: string): Promise<VCServer | null> {
  const store = await loadStore()
  return store.servers.find(s => s.id === id) || null
}

export interface EnrichedServer {
  id: string
  name: string
  description: string
  icon: string
  banner: string
  ownerId: string
  ownerName: string
  memberCount: number
  channelCount: number
  roleCount: number
  textChannels: number
  voiceChannels: number
  categories: number
  createdAt: string
  isVerified?: boolean
  nsfw?: boolean
  members: Record<string, VCServerMember>
  channels: VCChannel[]
  roles: VCRole[]
  bannedUserIds: string[]
  invites: VCInvite[]
}

async function enrichServer(server: VCServer, store: VCStore): Promise<EnrichedServer> {
  const owner = store.users.find(u => u.id === server.ownerId)
  const channels = server.channels
  const textChannels = channels.filter(c => c.type === 'text').length
  const voiceChannels = channels.filter(c => c.type === 'voice').length
  const categories = channels.filter(c => c.type === 'category').length

  return {
    ...server,
    ownerName: owner?.displayName || owner?.username || 'Bilinmiyor',
    memberCount: Object.keys(server.members).length,
    channelCount: channels.length,
    roleCount: server.roles.length,
    textChannels,
    voiceChannels,
    categories,
  }
}

export async function getEnrichedServersPaginated(
  page = 0,
  pageSize = 20,
  search?: string
): Promise<{ servers: EnrichedServer[]; total: number }> {
  const store = await loadStore()
  let servers = store.servers

  if (search) {
    const s = search.toLowerCase()
    servers = servers.filter((server: any) =>
      server.name.toLowerCase().includes(s) ||
      server.description.toLowerCase().includes(s) ||
      server.ownerId.toLowerCase().includes(s)
    )
  }

  servers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = servers.length
  const start = page * pageSize
  const paginated = servers.slice(start, start + pageSize)
  const enriched = await Promise.all(paginated.map(s => enrichServer(s, store)))

  return { servers: enriched, total }
}

export async function getEnrichedServerById(id: string): Promise<EnrichedServer | null> {
  const store = await loadStore()
  const server = store.servers.find(s => s.id === id)
  if (!server) return null
  return enrichServer(server, store)
}

export async function getServersPaginated(
  page = 0,
  pageSize = 20,
  search?: string
): Promise<{ servers: VCServer[]; total: number }> {
  const store = await loadStore()
  let servers = store.servers

  if (search) {
    const s = search.toLowerCase()
    servers = servers.filter((server: any) =>
      server.name.toLowerCase().includes(s) ||
      server.description.toLowerCase().includes(s) ||
      server.ownerId.toLowerCase().includes(s)
    )
  }

  servers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = servers.length
  const start = page * pageSize
  return { servers: servers.slice(start, start + pageSize), total }
}

export async function getServerChannels(serverId: string): Promise<VCChannel[]> {
  const server = await getServerById(serverId)
  return server?.channels || []
}

export async function getServerRoles(serverId: string): Promise<VCRole[]> {
  const server = await getServerById(serverId)
  return server?.roles || []
}

export async function getServerMembers(serverId: string): Promise<Array<VCUser & { member: VCServer['members'][string] }>> {
  const store = await loadStore()
  const server = store.servers.find(s => s.id === serverId)
  if (!server) return []

  const users = store.users.filter(u => server.members[u.id])
  return users.map((user: any) => ({
    ...user,
    member: server.members[user.id]!,
  }))
}

// ==================== MODERATION QUERIES ====================

export async function getBans(serverId?: string): Promise<VCBan[]> {
  const store = await loadStore()
  if (!store.control) return []
  let bans = store.control.bans
  if (serverId) {
    bans = bans.filter(b => b.serverId === serverId)
  }
  return bans.filter(b => b.active)
}

export async function getReports(status?: string): Promise<VCReport[]> {
  const store = await loadStore()
  if (!store.control) return []
  let reports = store.control.reports
  if (status) {
    reports = reports.filter(r => r.status === status)
  }
  return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function getAppeals(status?: string): Promise<VCAppeal[]> {
  const store = await loadStore()
  if (!store.control) return []
  let appeals = store.control.appeals
  if (status) {
    appeals = appeals.filter(a => a.status === status)
  }
  return appeals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function getAnnouncements(): Promise<VCAnnouncement[]> {
  const store = await loadStore()
  if (!store.control) return []
  return store.control.announcements
    .filter(a => a.published)
    .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime())
}

export async function getAuditLogs(serverId?: string, limit = 100): Promise<VCAuditLog[]> {
  const store = await loadStore()
  if (!store.control) return []
  let logs = store.control.audit
  if (serverId) {
    logs = logs.filter(l => l.serverId === serverId)
  }
  return logs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
}

export async function getIpBlocks(): Promise<import('@/types').VCIpBlock[]> {
  const store = await loadStore()
  if (!store.control) return []
  return store.control.ipBlocks.filter(b => b.active)
}

// ==================== MESSAGING QUERIES ====================

export async function getMessages(channelId: string, limit = 50): Promise<VCMessage[]> {
  const store = await loadStore()
  return store.messages
    .filter(m => m.channelId === channelId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
}

export async function getDirectMessages(userId1: string, userId2: string): Promise<VCDirectMessage | null> {
  const store = await loadStore()
  return store.directMessages.find(dm =>
    dm.participants.includes(userId1) && dm.participants.includes(userId2)
  ) || null
}

export async function getGroupDms(userId: string): Promise<VCGroupDM[]> {
  const store = await loadStore()
  return store.groupDms.filter(gdm => gdm.participants.includes(userId))
}

// ==================== NOTIFICATIONS ====================

export async function getNotifications(userId: string, unreadOnly = false): Promise<VCNotification[]> {
  const store = await loadStore()
  let notifications = store.notifications.filter(n => n.userId === userId)
  if (unreadOnly) {
    notifications = notifications.filter(n => !n.read)
  }
  return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

// ==================== FRIEND REQUESTS ====================

export async function getFriendRequests(userId: string): Promise<VCFriendRequest[]> {
  const store = await loadStore()
  return store.friendRequests.filter(fr =>
    fr.fromUserId === userId || fr.toUserId === userId
  )
}

// ==================== STATS ====================

export async function getDashboardStats(): Promise<import('@/types').DashboardStats> {
  const store = await loadStore()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000

  const sessionUserIds = new Set(store.sessions.map(s => s.userId))
  const onlineUsers = store.users.filter(u => sessionUserIds.has(u.id)).length

  const recentUsers = store.users.filter(u => now - new Date(u.createdAt).getTime() < dayMs).length
  const recentServers = store.servers.filter(s => now - new Date(s.createdAt).getTime() < dayMs).length
  const recentMessages = store.messages.filter(m => now - new Date(m.createdAt).getTime() < dayMs).length

  const activeBans = store.control?.bans.filter(b => b.active && (!b.expiresAt || new Date(b.expiresAt).getTime() > now)).length || 0
  const pendingReports = store.control?.reports.filter(r => r.status === 'pending').length || 0
  const pendingAppeals = store.control?.appeals.filter(a => a.status === 'pending').length || 0

  // Estimate storage (rough calculation)
  const storeSize = JSON.stringify(store).length

  return {
    totalUsers: store.users.length,
    totalServers: store.servers.length,
    totalChannels: store.servers.reduce((acc, s) => acc + s.channels.length, 0),
    onlineUsers,
    activeVoiceConnections: 0, // Would need WebSocket connection to get real-time
    messagesLast24h: recentMessages,
    newUsersLast24h: recentUsers,
    newServersLast24h: recentServers,
    bansActive: activeBans,
    reportsPending: pendingReports,
    appealsPending: pendingAppeals,
    storageUsed: storeSize,
    uptime: process.uptime(),
  }
}

export async function getUserGrowthData(days = 30): Promise<Array<{ date: string; count: number }>> {
  const store = await loadStore()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const data: Array<{ date: string; count: number }> = []

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = now - i * dayMs
    const dayEnd = dayStart + dayMs
    const count = store.users.filter(u => {
      const created = new Date(u.createdAt).getTime()
      return created >= dayStart && created < dayEnd
    }).length
    data.push({
      date: new Date(dayStart).toISOString().split('T')[0],
      count,
    })
  }
  return data
}

export async function getServerGrowthData(days = 30): Promise<Array<{ date: string; count: number }>> {
  const store = await loadStore()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const data: Array<{ date: string; count: number }> = []

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = now - i * dayMs
    const dayEnd = dayStart + dayMs
    const count = store.servers.filter(s => {
      const created = new Date(s.createdAt).getTime()
      return created >= dayStart && created < dayEnd
    }).length
    data.push({
      date: new Date(dayStart).toISOString().split('T')[0],
      count,
    })
  }
  return data
}

export async function getMessageActivityData(days = 30): Promise<Array<{ date: string; count: number }>> {
  const store = await loadStore()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const data: Array<{ date: string; count: number }> = []

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = now - i * dayMs
    const dayEnd = dayStart + dayMs
    const count = store.messages.filter(m => {
      const created = new Date(m.createdAt).getTime()
      return created >= dayStart && created < dayEnd
    }).length
    data.push({
      date: new Date(dayStart).toISOString().split('T')[0],
      count,
    })
  }
  return data
}

// ==================== REAL-TIME (WebSocket) ====================

export interface VCWebSocketEvent {
  type: string
  data: unknown
  timestamp: string
}

type WSHandler = (event: VCWebSocketEvent) => void

let ws: WebSocket | null = null
let wsHandlers: WSHandler[] = []
let wsReconnectAttempts = 0
const MAX_RECONNECT_ATTEMPTS = 10
const WS_URL = process.env.VC_WS_URL || 'ws://localhost:3000'

export function connectWebSocket(): WebSocket | null {
  if (ws?.readyState === WebSocket.OPEN) return ws

  try {
    ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      console.log('[VC-WS] Connected')
      wsReconnectAttempts = 0
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        wsHandlers.forEach(handler => handler(data))
      } catch (e) {
        console.error('[VC-WS] Parse error:', e)
      }
    }

    ws.onclose = () => {
      console.log('[VC-WS] Disconnected')
      if (wsReconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        wsReconnectAttempts++
        setTimeout(connectWebSocket, Math.min(1000 * 2 ** wsReconnectAttempts, 30000))
      }
    }

    ws.onerror = (error) => {
      console.error('[VC-WS] Error:', error)
    }

    return ws
  } catch (error) {
    console.error('[VC-WS] Connection failed:', error)
    return null
  }
}

export function onWebSocketEvent(handler: WSHandler): () => void {
  wsHandlers.push(handler)
  return () => {
    wsHandlers = wsHandlers.filter(h => h !== handler)
  }
}

export function disconnectWebSocket(): void {
  if (ws) {
    ws.close()
    ws = null
  }
}

// ==================== SERVER ACTIONS (write to store.json) ====================

// Generate unique IDs
function generateId(prefix = ''): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`
}

export async function banUser(
  userId: string,
  serverId: string | undefined,
  moderatorId: string,
  reason: string,
  expiresAt?: string
): Promise<{ success: boolean; ban?: VCBan; error?: string }> {
  try {
    const store = await loadStore(true) // Force fresh load

    // Check if user exists
    const user = store.users.find(u => u.id === userId)
    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Check if already banned (active ban)
    const existingBan = store.control?.bans.find(b => b.userId === userId && b.active && (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now()))
    if (existingBan) {
      return { success: false, error: 'User is already banned' }
    }

    const ban: VCBan = {
      id: generateId('ban_'),
      userId,
      serverId,
      moderatorId,
      reason,
      createdAt: new Date().toISOString(),
      expiresAt,
      active: true,
    }

    if (!store.control) {
      store.control = {
        bans: [],
        audit: [],
        reports: [],
        appeals: [],
        announcements: [],
        emergency: { registration: false, serverCreation: false },
        ipEvents: [],
        ipBlocks: [],
      }
    }

    store.control.bans.push(ban)

    // Add audit log
    store.control.audit.push({
      id: generateId('audit_'),
      action: 'ban_user',
      userId: moderatorId,
      targetId: userId,
      targetType: 'user',
      serverId,
      changes: { reason: { old: undefined, new: reason }, expiresAt: { old: undefined, new: expiresAt } },
      createdAt: new Date().toISOString(),
    })

    await writeStore(store)
    console.log('[VC-API] banUser success:', ban.id)
    return { success: true, ban }
  } catch (error) {
    console.error('[VC-API] banUser error:', error)
    return { success: false, error: 'Failed to ban user' }
  }
}

export async function unbanUser(banId: string, moderatorId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    const banIndex = store.control?.bans.findIndex(b => b.id === banId)
    if (banIndex === undefined || banIndex === -1) {
      return { success: false, error: 'Ban not found' }
    }

    const ban = store.control!.bans[banIndex]
    ban.active = false

    // Add audit log
    if (store.control) {
      store.control.audit.push({
        id: generateId('audit_'),
        action: 'unban_user',
        userId: moderatorId,
        targetId: ban.userId,
        targetType: 'user',
        serverId: ban.serverId,
        changes: { banId: { old: undefined, new: banId } },
        createdAt: new Date().toISOString(),
      })
    }

    await writeStore(store)
    console.log('[VC-API] unbanUser success:', banId)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] unbanUser error:', error)
    return { success: false, error: 'Failed to unban user' }
  }
}

export async function resolveReport(reportId: string, moderatorId: string, status: 'resolved' | 'dismissed', note?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    const reportIndex = store.control?.reports.findIndex(r => r.id === reportId)
    if (reportIndex === undefined || reportIndex === -1) {
      return { success: false, error: 'Report not found' }
    }

    const report = store.control!.reports[reportIndex]
    report.status = status
    report.resolvedAt = new Date().toISOString()
    report.moderatorId = moderatorId
    if (note) report.moderatorNote = note

    // Add audit log
    if (store.control) {
      store.control.audit.push({
        id: generateId('audit_'),
        action: status === 'resolved' ? 'resolve_report' : 'dismiss_report',
        userId: moderatorId,
        targetId: report.reportedUserId,
        targetType: 'user',
        serverId: report.serverId,
        changes: { reportId: { old: undefined, new: reportId }, status: { old: undefined, new: status }, note: { old: undefined, new: note } },
        createdAt: new Date().toISOString(),
      })
    }

    await writeStore(store)
    console.log('[VC-API] resolveReport success:', reportId, status)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] resolveReport error:', error)
    return { success: false, error: 'Failed to resolve report' }
  }
}

export async function resolveAppeal(appealId: string, moderatorId: string, status: 'approved' | 'denied', note?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    const appealIndex = store.control?.appeals.findIndex(a => a.id === appealId)
    if (appealIndex === undefined || appealIndex === -1) {
      return { success: false, error: 'Appeal not found' }
    }

    const appeal = store.control!.appeals[appealIndex]
    appeal.status = status
    appeal.resolvedAt = new Date().toISOString()
    appeal.moderatorId = moderatorId
    if (note) appeal.moderatorNote = note

    // If approved, also deactivate the associated ban
    let serverId: string | undefined
    if (status === 'approved' && appeal.banId) {
      const ban = store.control!.bans.find(b => b.id === appeal.banId)
      if (ban) {
        ban.active = false
        serverId = ban.serverId
      }
    }

    // Add audit log
    if (store.control) {
      store.control.audit.push({
        id: generateId('audit_'),
        action: status === 'approved' ? 'approve_appeal' : 'deny_appeal',
        userId: moderatorId,
        targetId: appeal.userId,
        targetType: 'user',
        serverId,
        changes: { appealId: { old: undefined, new: appealId }, status: { old: undefined, new: status }, note: { old: undefined, new: note } },
        createdAt: new Date().toISOString(),
      })
    }

    await writeStore(store)
    console.log('[VC-API] resolveAppeal success:', appealId, status)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] resolveAppeal error:', error)
    return { success: false, error: 'Failed to resolve appeal' }
  }
}

export async function createAnnouncement(
  title: string,
  content: string,
  authorId: string,
  target: 'global' | 'server' | 'user',
  targetId?: string,
  priority: 'low' | 'normal' | 'high' | 'critical' = 'normal'
): Promise<{ success: boolean; announcement?: VCAnnouncement; error?: string }> {
  try {
    const store = await loadStore(true)

    const announcement: VCAnnouncement = {
      id: generateId('ann_'),
      title,
      content,
      authorId,
      target,
      targetId,
      priority,
      published: true,
      publishedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }

    if (!store.control) {
      store.control = {
        bans: [],
        audit: [],
        reports: [],
        appeals: [],
        announcements: [],
        emergency: { registration: false, serverCreation: false },
        ipEvents: [],
        ipBlocks: [],
      }
    }

    store.control.announcements.push(announcement)

    // Add audit log
    store.control.audit.push({
      id: generateId('audit_'),
      action: 'create_announcement',
      userId: authorId,
      targetId: targetId || 'global',
      targetType: target === 'server' ? 'server' : target === 'user' ? 'user' : 'server',
      serverId: target === 'server' ? targetId : undefined,
      changes: { title: { old: undefined, new: title }, target: { old: undefined, new: target }, priority: { old: undefined, new: priority } },
      createdAt: new Date().toISOString(),
    })

    await writeStore(store)
    console.log('[VC-API] createAnnouncement success:', announcement.id)
    return { success: true, announcement }
  } catch (error) {
    console.error('[VC-API] createAnnouncement error:', error)
    return { success: false, error: 'Failed to create announcement' }
  }
}

export async function blockIp(ip: string, moderatorId: string, reason: string, expiresAt?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    // Check if already blocked
    const existingBlock = store.control?.ipBlocks.find(b => b.ip === ip && b.active && (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now()))
    if (existingBlock) {
      return { success: false, error: 'IP is already blocked' }
    }

    const block = {
      id: generateId('ipblock_'),
      ip,
      moderatorId,
      reason,
      createdAt: new Date().toISOString(),
      expiresAt,
      active: true,
    } as import('@/types').VCIpBlock

    if (!store.control) {
      store.control = {
        bans: [],
        audit: [],
        reports: [],
        appeals: [],
        announcements: [],
        emergency: { registration: false, serverCreation: false },
        ipEvents: [],
        ipBlocks: [],
      }
    }

    store.control.ipBlocks.push(block)

    // Add audit log
    store.control.audit.push({
      id: generateId('audit_'),
      action: 'block_ip',
      userId: moderatorId,
      targetId: ip,
      targetType: 'user',
      changes: { reason: { old: undefined, new: reason }, expiresAt: { old: undefined, new: expiresAt } },
      createdAt: new Date().toISOString(),
    })

    await writeStore(store)
    console.log('[VC-API] blockIp success:', ip)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] blockIp error:', error)
    return { success: false, error: 'Failed to block IP' }
  }
}

export async function unblockIp(ip: string, moderatorId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    const blockIndex = store.control?.ipBlocks.findIndex(b => b.ip === ip && b.active)
    if (blockIndex === undefined || blockIndex === -1) {
      return { success: false, error: 'IP block not found' }
    }

    const block = store.control!.ipBlocks[blockIndex]
    block.active = false

    // Add audit log
    if (store.control) {
      store.control.audit.push({
        id: generateId('audit_'),
        action: 'unblock_ip',
        userId: moderatorId,
        targetId: ip,
        targetType: 'user',
        changes: { blockId: { old: undefined, new: block.id } },
        createdAt: new Date().toISOString(),
      })
    }

    await writeStore(store)
    console.log('[VC-API] unblockIp success:', ip)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] unblockIp error:', error)
    return { success: false, error: 'Failed to unblock IP' }
  }
}

export async function toggleEmergencyMode(type: 'registration' | 'serverCreation', enabled: boolean, moderatorId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const store = await loadStore(true)

    if (!store.control) {
      store.control = {
        bans: [],
        audit: [],
        reports: [],
        appeals: [],
        announcements: [],
        emergency: { registration: false, serverCreation: false },
        ipEvents: [],
        ipBlocks: [],
      }
    }

    store.control.emergency[type] = enabled

    // Add audit log
    store.control.audit.push({
      id: generateId('audit_'),
      action: 'toggle_emergency_mode',
      userId: moderatorId,
      targetId: type,
      targetType: 'server',
      changes: { type: { old: undefined, new: type }, enabled: { old: undefined, new: enabled } },
      createdAt: new Date().toISOString(),
    })

    await writeStore(store)
    console.log('[VC-API] toggleEmergencyMode success:', type, enabled)
    return { success: true }
  } catch (error) {
    console.error('[VC-API] toggleEmergencyMode error:', error)
    return { success: false, error: 'Failed to toggle emergency mode' }
  }
}

// ==================== ENRICHED USER QUERIES ====================

export interface EnrichedUser {
  id: string
  username: string
  displayName: string
  email: string
  avatar: string
  bio: string
  banner: string
  createdAt: string
  lastSeen?: string
  isOnline: boolean
  isBanned: boolean
  isVerified: boolean
  friendsCount: number
  serversCount: number
  role: 'user' | 'moderator' | 'admin'
  allowDirectMessages: boolean
  blockedUsersCount: number
}

async function enrichUser(user: VCUser, store: VCStore): Promise<EnrichedUser> {
  const sessionUserIds = new Set(store.sessions.map(s => s.userId))
  const isOnline = sessionUserIds.has(user.id)

  const control = store.control
  const activeBans = control?.bans.filter(b => b.active && (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now())) || []
  const isBanned = activeBans.some(b => b.userId === user.id)

  // Check if user has admin/moderator role in any server
  let role: 'user' | 'moderator' | 'admin' = user.role || 'user'
  if (!role || role === 'user') {
    for (const server of store.servers) {
      const member = server.members[user.id]
      if (member) {
        const memberRoles = server.roles.filter(r => member.roles.includes(r.id))
        const hasAdmin = memberRoles.some(r => r.permissions?.administrator)
        const hasMod = memberRoles.some(r => r.permissions?.moderateMembers || r.permissions?.manageMessages || r.permissions?.kickMembers || r.permissions?.banMembers)
        if (hasAdmin) role = 'admin'
        else if (hasMod && role !== 'admin') role = 'moderator'
      }
    }
  }

  // Count servers user is member of
  let serversCount = 0
  for (const server of store.servers) {
    if (server.members[user.id]) serversCount++
  }

  return {
    ...user,
    isOnline,
    isBanned,
    isVerified: false, // VCUser doesn't have this field
    friendsCount: user.friends?.length || 0,
    serversCount,
    role,
    allowDirectMessages: user.allowDirectMessages ?? true,
    blockedUsersCount: user.blockedUsers?.length || 0,
  }
}

export async function getEnrichedUsersPaginated(
  page = 0,
  pageSize = 20,
  search?: string,
  sortBy = 'createdAt',
  sortDesc = true
): Promise<{ users: EnrichedUser[]; total: number }> {
  const store = await loadStore()
  let users = store.users

  if (search) {
    const s = search.toLowerCase()
    users = users.filter(u =>
      u.username.toLowerCase().includes(s) ||
      u.displayName.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s) ||
      u.id.toLowerCase().includes(s)
    )
  }

  // Enrich all users first (for accurate sorting on computed fields)
  const enrichedUsers = await Promise.all(users.map(u => enrichUser(u, store)))

  enrichedUsers.sort((a, b) => {
    const aVal = (a as any)[sortBy]
    const bVal = (b as any)[sortBy]
    if (aVal == null && bVal == null) return 0
    if (aVal == null) return sortDesc ? -1 : 1
    if (bVal == null) return sortDesc ? 1 : -1
    if (aVal < bVal) return sortDesc ? 1 : -1
    if (aVal > bVal) return sortDesc ? -1 : 1
    return 0
  })

  const total = enrichedUsers.length
  const start = page * pageSize
  return { users: enrichedUsers.slice(start, start + pageSize), total }
}

export async function getEnrichedUserById(id: string): Promise<EnrichedUser | null> {
  const store = await loadStore()
  const user = store.users.find(u => u.id === id)
  if (!user) return null
  return enrichUser(user, store)
}

// ==================== EXPORT ALL ====================

export const vcApi = {
  // Users
  getUsers,
  getUserById,
  getUserByEmail,
  getUsersPaginated,
  getEnrichedUsersPaginated,
  getEnrichedUserById,
  getOnlineUsers,

  // Servers
  getServers,
  getServerById,
  getServersPaginated,
  getEnrichedServersPaginated,
  getEnrichedServerById,
  getServerChannels,
  getServerRoles,
  getServerMembers,

  // Moderation
  getBans,
  getReports,
  getAppeals,
  getAnnouncements,
  getAuditLogs,
  getIpBlocks,

  // Messaging
  getMessages,
  getDirectMessages,
  getGroupDms,

  // Notifications
  getNotifications,

  // Friends
  getFriendRequests,

  // Stats
  getDashboardStats,
  getUserGrowthData,
  getServerGrowthData,
  getMessageActivityData,

  // Real-time
  connectWebSocket,
  onWebSocketEvent,
  disconnectWebSocket,

  // Actions
  banUser,
  unbanUser,
  resolveReport,
  resolveAppeal,
  createAnnouncement,
  blockIp,
  unblockIp,
  toggleEmergencyMode,

  // Store
  loadStore,
}