'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { UsersTable } from './components/users-table'
import { UsersToolbar } from './components/users-toolbar'
import { Pagination } from '@/components/ui/pagination'
import { SkeletonCard, SkeletonTableRow } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export default function UsersPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Kullanıcılar</h1>
            <p className="text-muted-foreground">Tüm kayıtlı kullanıcıları yönetin ve izleyin</p>
          </div>
        </div>

        {/* Toolbar */}
        <UsersToolbar />

        {/* Users Table */}
        <Card>
          <CardContent className="p-0">
            <UsersTable />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}