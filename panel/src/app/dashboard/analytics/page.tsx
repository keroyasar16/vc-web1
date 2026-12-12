'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { AnalyticsCharts } from './components/analytics-charts'
import { AnalyticsStats } from './components/analytics-stats'
import { Card, CardContent } from '@/components/ui/card'

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Analitik</h1>
            <p className="text-muted-foreground">Kullanıcı, sunucu ve aktivite istatistikleri</p>
          </div>
        </div>

        <AnalyticsStats />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <AnalyticsCharts type="users" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <AnalyticsCharts type="servers" />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-6">
            <AnalyticsCharts type="messages" />
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <AnalyticsCharts type="distribution" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <AnalyticsCharts type="realtime" />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}