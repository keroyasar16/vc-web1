'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { ModerationTabs } from './components/moderation-tabs'

export default function ModerationPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Moderasyon</h1>
            <p className="text-muted-foreground">Raporlar, banlar, itirazlar ve denetim kayıtlarını yönetin</p>
          </div>
        </div>

        <ModerationTabs />
      </div>
    </DashboardLayout>
  )
}