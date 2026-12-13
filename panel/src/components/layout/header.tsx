'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown'
import { Bell, Moon, Sun, User, Settings, LogOut, MoreHorizontal, Flag, Gavel, UserPlus, Megaphone } from 'lucide-react'
import { useTheme } from 'next-themes'
import { formatRelativeTime } from '@/lib/utils'

interface Notification {
  id: string
  type: 'report_created' | 'appeal_submitted' | 'user_registered' | 'user_banned' | 'server_created' | 'announcement_created'
  title: string
  description: string
  timestamp: string
  userId?: string
  userName?: string
}

const notificationIcons = {
  report_created: { icon: Flag, color: 'text-yellow-600', bg: 'bg-yellow-500/10' },
  appeal_submitted: { icon: Gavel, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  user_registered: { icon: UserPlus, color: 'text-green-600', bg: 'bg-green-500/10' },
  user_banned: { icon: Megaphone, color: 'text-red-600', bg: 'bg-red-500/10' },
  server_created: { icon: Megaphone, color: 'text-blue-600', bg: 'bg-blue-500/10' },
  announcement_created: { icon: Megaphone, color: 'text-purple-600', bg: 'bg-purple-500/10' },
}

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [notificationsLoading, setNotificationsLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true

    async function fetchNotifications() {
      try {
        const response = await fetch('/api/dashboard/recent-activity?limit=10', { credentials: 'include' })
        if (!response.ok) throw new Error('Failed to fetch')
        const result = await response.json()
        if (mounted) {
          setNotifications(result.activities || [])
          setNotificationsLoading(false)
        }
      } catch (err) {
        console.error('Failed to fetch notifications:', err)
        if (mounted) {
          setNotificationsLoading(false)
        }
      }
    }

    fetchNotifications()
    const interval = setInterval(fetchNotifications, 60000) // Refresh every minute

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  const unreadCount = notifications.filter(n =>
    ['report_created', 'appeal_submitted'].includes(n.type)
  ).length

  return (
    <header className="sticky top-0 z-30 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center gap-4 px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="btn-ghost btn-icon lg:hidden"
        aria-label="Menüyü aç"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex-1 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-lg">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <svg className="h-5 w-5 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="hidden sm:block">VC Admin Panel</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="btn-ghost btn-icon"
            aria-label={theme === 'dark' ? 'Açık mod' : 'Koyu mod'}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </button>

          {/* Notifications - aligned right */}
          <DropdownMenu align="end" sideOffset={5}>
            <DropdownMenuTrigger>
              <button className="btn-ghost btn-icon relative" aria-label="Bildirimler">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuLabel className="flex items-center justify-between">
              Bildirimler
              {unreadCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                  {unreadCount} okunmamış
                </span>
              )}
            </DropdownMenuLabel>
            {notificationsLoading ? (
              <DropdownMenuItem inset>
                <div className="flex items-center gap-3 p-2 animate-pulse">
                  <div className="h-8 w-8 rounded-full bg-muted" />
                  <div className="flex-1 space-y-1">
                    <div className="h-4 w-3/4 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                  </div>
                </div>
              </DropdownMenuItem>
            ) : notifications.length === 0 ? (
              <DropdownMenuItem inset className="text-center text-muted-foreground py-4">
                Bildirim yok
              </DropdownMenuItem>
            ) : (
              <>
                {notifications.slice(0, 5).map(notification => {
                  const iconInfo = notificationIcons[notification.type as keyof typeof notificationIcons] || notificationIcons.user_registered
                  const Icon = iconInfo.icon
                  return (
                    <DropdownMenuItem key={notification.id} inset>
                      <div className="flex items-start gap-3 p-2">
                        <div className={cn('h-8 w-8 rounded-full flex items-center justify-center', iconInfo.bg)}>
                          <Icon className={cn('h-4 w-4', iconInfo.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{notification.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{notification.description}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">{formatRelativeTime(notification.timestamp)}</span>
                      </div>
                    </DropdownMenuItem>
                  )
                })}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-center text-primary" inset onClick={() => window.location.href = '/dashboard/moderation/reports'}>
                  Tüm bildirimleri gör
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenu>

          {/* User Menu - aligned right, next to notifications */}
          <DropdownMenu align="end" sideOffset={5}>
            <DropdownMenuTrigger className="gap-2">
              <Avatar
                src={session?.user?.image}
                name={session?.user?.name || 'Admin'}
                size="sm"
              />
              <span className="hidden md:block font-medium">{session?.user?.name || 'Admin'}</span>
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuLabel>Hesap</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => window.location.href = '/dashboard/settings'}>
              <User className="h-4 w-4" />
              Profil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.location.href = '/dashboard/settings'}>
              <Settings className="h-4 w-4" />
              Ayarlar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={() => signOut({ callbackUrl: '/login' })}>
              <LogOut className="h-4 w-4" />
              Çıkış yap
            </DropdownMenuItem>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}