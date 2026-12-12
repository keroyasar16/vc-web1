'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { SettingsTabs } from './components/settings-tabs'

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Ayarlar</h1>
            <p className="text-muted-foreground">Panel ayarlarınızı ve tercihlerinizi yönetin</p>
          </div>
        </div>

        <SettingsTabs />
      </div>
    </DashboardLayout>
  )
}