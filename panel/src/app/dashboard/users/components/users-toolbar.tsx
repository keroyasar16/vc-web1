'use client'

import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Search, Filter, Download, Plus } from 'lucide-react'

export function UsersToolbar() {
  const [search, setSearch] = React.useState('')
  const [roleFilter, setRoleFilter] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled by the table component via props/context
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 border-b bg-muted/30">
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Kullanıcı ara (isim, e-posta, ID)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-10 w-full"
            aria-label="Kullanıcı ara"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 flex-wrap">
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: '', label: 'Tüm Roller' },
            { value: 'admin', label: 'Yönetici' },
            { value: 'moderator', label: 'Moderatör' },
            { value: 'user', label: 'Kullanıcı' },
          ]}
          placeholder="Rol"
          className="w-40"
        />

        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: '', label: 'Tüm Durumlar' },
            { value: 'online', label: 'Çevrimiçi' },
            { value: 'offline', label: 'Çevrimdışı' },
            { value: 'banned', label: 'Banlı' },
            { value: 'verified', label: 'Doğrulanmış' },
          ]}
          placeholder="Durum"
          className="w-40"
        />

        <Button variant="outline" size="icon" className="hidden sm:flex">
          <Filter className="h-4 w-4" />
          <span className="sr-only">Filtreler</span>
        </Button>

        <Button variant="outline" className="hidden sm:flex">
          <Download className="h-4 w-4 mr-2" />
          Dışa Aktar
        </Button>

        <Button className="hidden sm:flex">
          <Plus className="h-4 w-4 mr-2" />
          Kullanıcı Ekle
        </Button>
      </div>
    </div>
  )
}