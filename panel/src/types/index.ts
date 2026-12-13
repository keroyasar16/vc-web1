// VC Server Data Types (matching server.js structures)

export interface VCUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  banner: string;
  email: string;
  allowDirectMessages: boolean;
  createdAt: string;
  friends: string[];
  blockedUsers: string[];
  role?: 'admin' | 'moderator' | 'user';
  lastSeen?: string;
  isOnline?: boolean;
  servers?: string[]; // server IDs user is member of
}

export interface VCServer {
  id: string;
  name: string;
  description: string;
  icon: string;
  banner: string;
  ownerId: string;
  password?: string; // hashed
  createdAt: string;
  members: Record<string, VCServerMember>;
  channels: VCChannel[];
  roles: VCRole[];
  nicknames: Record<string, string>;
  bannedUserIds: string[];
  invites: VCInvite[];
}

export interface VCServerMember {
  userId: string;
  roles: string[];
  joinedAt: string;
  nickname?: string;
  muted?: boolean;
  deafened?: boolean;
}

export interface VCChannel {
  id: string;
  serverId: string;
  type: 'text' | 'voice' | 'category';
  name: string;
  position: number;
  parentId?: string; // for category
  topic?: string;
  nsfw?: boolean;
  bitrate?: number;
  userLimit?: number;
  permissions?: Record<string, Record<string, boolean>>; // roleId -> permission -> allow
  createdAt: string;
}

export interface VCRole {
  id: string;
  serverId: string;
  name: string;
  color: string;
  position: number;
  permissions: Record<string, boolean>;
  mentionable: boolean;
  hoist: boolean;
  managed: boolean;
  createdAt: string;
}

export interface VCInvite {
  code: string;
  serverId: string;
  channelId: string;
  inviterId: string;
  maxUses: number;
  uses: number;
  maxAge: number;
  temporary: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface VCMessage {
  id: string;
  channelId: string;
  serverId?: string;
  authorId: string;
  content: string;
  attachments: VCAttachment[];
  embeds: VCEmbed[];
  mentions: string[];
  replyTo?: string;
  pinned: boolean;
  editedAt?: string;
  createdAt: string;
}

export interface VCAttachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  url: string;
  width?: number;
  height?: number;
  duration?: number;
}

export interface VCEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  fields?: Array<{ name: string; value: string; inline?: boolean }>;
  author?: { name: string; url?: string; iconUrl?: string };
  footer?: { text: string; iconUrl?: string };
  image?: { url: string; width?: number; height?: number };
  thumbnail?: { url: string; width?: number; height?: number };
  timestamp?: string;
}

export interface VCDirectMessage {
  id: string;
  participants: string[]; // user IDs
  messages: VCMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface VCGroupDM {
  id: string;
  name: string;
  icon: string;
  ownerId: string;
  participants: string[];
  messages: VCMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface VCNotification {
  id: string;
  userId: string;
  type: 'mention' | 'reply' | 'invite' | 'friend_request' | 'server_invite' | 'system';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface VCFriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined' | 'blocked';
  createdAt: string;
}

export interface VCSession {
  id: string;
  userId: string;
  tokenHash: string;
  ip?: string;
  userAgent?: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
}

export interface VCPreset {
  id: string;
  name: string;
  description: string;
  permissions: Record<string, boolean>;
}

export interface VCAuditLog {
  id: string;
  serverId?: string; // undefined = global action
  userId: string;
  action: string;
  targetType: 'user' | 'channel' | 'role' | 'server' | 'message';
  targetId: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
  reason?: string;
  ip?: string;
  createdAt: string;
}

// VC Control 2.0/4.0 Moderation Types
export interface VCBan {
  id: string;
  userId: string;
  serverId?: string; // undefined = global ban
  moderatorId: string;
  reason: string;
  expiresAt?: string; // undefined = permanent
  createdAt: string;
  active: boolean;
  appealId?: string;
}

export interface VCReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  serverId?: string;
  channelId?: string;
  messageId?: string;
  reason: string;
  description: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  moderatorId?: string;
  moderatorNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface VCAppeal {
  id: string;
  banId: string;
  userId: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  moderatorId?: string;
  moderatorNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface VCAnnouncement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  target: 'global' | 'server' | 'user';
  targetId?: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  published: boolean;
  createdAt: string;
  publishedAt?: string;
}

export interface VCIpBlock {
  id: string;
  ip: string;
  reason: string;
  moderatorId: string;
  expiresAt?: string;
  createdAt: string;
  active: boolean;
}

export interface VCIpEvent {
  ip: string;
  kind: 'login' | 'register' | 'password_reset' | 'failed_login' | 'api_request';
  userId?: string;
  at: string;
}

// Store structure
export interface VCStore {
  users: VCUser[];
  servers: VCServer[];
  sessions: VCSession[];
  messages: VCMessage[];
  directMessages: VCDirectMessage[];
  groupDms: VCGroupDM[];
  notifications: VCNotification[];
  friendRequests: VCFriendRequest[];
  passwordResets: VCPreset[];
  control?: {
    bans: VCBan[];
    audit: VCAuditLog[];
    reports: VCReport[];
    appeals: VCAppeal[];
    announcements: VCAnnouncement[];
    emergency: {
      registration: boolean;
      serverCreation: boolean;
    };
    ipEvents: VCIpEvent[];
    ipBlocks: VCIpBlock[];
  };
}

// Panel-specific types
export interface PanelUser {
  id: string;
  email: string;
  name: string;
  image?: string;
  role: 'superadmin' | 'admin' | 'moderator';
  permissions: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export interface PanelSession {
  user: PanelUser;
  accessToken: string;
  expiresAt: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalServers: number;
  totalChannels: number;
  onlineUsers: number;
  activeVoiceConnections: number;
  messagesLast24h: number;
  newUsersLast24h: number;
  newServersLast24h: number;
  bansActive: number;
  reportsPending: number;
  appealsPending: number;
  storageUsed: number; // bytes
  uptime: number; // seconds
}

export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
    fill?: boolean;
  }>;
}

export interface TableColumn<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  accessorFn?: (row: T) => unknown;
  cell?: (value: unknown, row: T) => React.ReactNode;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  size?: number;
}

export interface PaginationState {
  pageIndex: number;
  pageSize: number;
}

export interface SortingState {
  id: string;
  desc: boolean;
}

export interface FilterState {
  id: string;
  value: unknown;
}