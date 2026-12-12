'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { StatCards } from './components/stat-cards'
import { RecentActivity } from './components/recent-activity'
import { QuickActions } from './components/quick-actions'
import { ServerStatus } from './components/server-status'
import { SkeletonCard, SkeletonText } from '@/components/ui/skeleton'

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">VC sunucunuza genel bakış ve hızlı erişim</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge-success">Canlı</span>
            <span className="text-sm text-muted-foreground">Son güncelleme: Az önce</span>
          </div>
        </div>

        {/* Stats Grid */}
        <StatCards />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Recent Activity & Quick Actions */}
          <div className="lg:col-span-2 space-y-6">
            <RecentActivity />
            <QuickActions />
          </div>

          {/* Right Column - Server Status */}
          <div className="space-y-6">
            <ServerStatus />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}