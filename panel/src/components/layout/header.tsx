'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarGroup } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown'
import { Bell, Moon, Sun, User, Settings, LogOut, ChevronDown } from 'lucide-react'
import { useTheme } from 'next-themes'

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [notificationsOpen, setNotificationsOpen] = React.useState(false)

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

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="btn-ghost btn-icon"
            aria-label={theme === 'dark' ? 'Açık mod' : 'Koyu mod'}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </button>

          {/* Notifications */}
          <DropdownMenu
            trigger={
              <button className="btn-ghost btn-icon relative" aria-label="Bildirimler">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center">
                  3
                </span>
              </button>
            }
          >
            <DropdownMenuLabel>Bildirimler</DropdownMenuLabel>
            <DropdownMenuItem inset>
              <div className="flex items-start gap-3 p-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg className="h-4 w-4 text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Yeni rapor</p>
                  <p className="text-xs text-muted-foreground truncate">Sunucu #123'de yeni bir rapor oluşturuldu</p>
                </div>
                <span className="text-xs text-muted-foreground">5 dk önce</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem inset>
              <div className="flex items-start gap-3 p-2">
                <div className="h-8 w-8 rounded-full bg-warning/10 flex items-center justify-center">
                  <svg className="h-4 w-4 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">İtiraz bekliyor</p>
                  <p className="text-xs text-muted-foreground truncate">Kullanıcı ban itirazı gönderdi</p>
                </div>
                <span className="text-xs text-muted-foreground">12 dk önce</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem inset>
              <div className="flex items-start gap-3 p-2">
                <div className="h-8 w-8 rounded-full bg-info/10 flex items-center justify-center">
                  <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Yeni kullanıcı</p>
                  <p className="text-xs text-muted-foreground truncate">Yeni bir kullanıcı kayıt oldu</p>
                </div>
                <span className="text-xs text-muted-foreground">1 saat önce</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-center text-primary" inset>
              Tüm bildirimleri gör
            </DropdownMenuItem>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu
            trigger={
              <DropdownMenuTrigger className="gap-2">
                <Avatar
                  src={session?.user?.image}
                  name={session?.user?.name || 'Admin'}
                  size="sm"
                />
                <span className="hidden md:block font-medium">{session?.user?.name || 'Admin'}</span>
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
            }
            align="end"
          >
            <DropdownMenuLabel>Hesap</DropdownMenuLabel>
            <DropdownMenuItem>
              <User className="h-4 w-4" />
              Profil
            </DropdownMenuItem>
            <DropdownMenuItem>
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