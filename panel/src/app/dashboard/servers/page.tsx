'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { ServersTable } from './components/servers-table'
import { ServersToolbar } from './components/servers-toolbar'
import { Card, CardContent } from '@/components/ui/card'

export default function ServersPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Sunucular</h1>
            <p className="text-muted-foreground">Tüm topluluk sunucularını yönetin ve izleyin</p>
          </div>
        </div>

        <ServersToolbar />

        <Card>
          <CardContent className="p-0">
            <ServersTable />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}