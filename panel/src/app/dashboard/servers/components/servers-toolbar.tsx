'use client'

import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Search, Filter, Download, Plus } from 'lucide-react'

export function ServersToolbar() {
  const [search, setSearch] = React.useState('')
  const [verifiedFilter, setVerifiedFilter] = React.useState('')
  const [nsfwFilter, setNsfwFilter] = React.useState('')

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 border-b bg-muted/30">
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          placeholder="Sunucu ara (isim, açıklama, sahip)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input pl-10 w-full"
          aria-label="Sunucu ara"
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Select
          value={verifiedFilter}
          onChange={(e) => setVerifiedFilter(e.target.value)}
          options={[
            { value: '', label: 'Tümü' },
            { value: 'verified', label: 'Doğrulanmış' },
            { value: 'unverified', label: 'Doğrulanmamış' },
          ]}
          placeholder="Doğrulama"
          className="w-40"
        />

        <Select
          value={nsfwFilter}
          onChange={(e) => setNsfwFilter(e.target.value)}
          options={[
            { value: '', label: 'Tümü' },
            { value: 'nsfw', label: 'NSFW' },
            { value: 'sfw', label: 'SFW' },
          ]}
          placeholder="İçerik"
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
          Sunucu Oluştur
        </Button>
      </div>
    </div>
  )
}