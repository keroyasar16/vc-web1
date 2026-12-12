'use client'

import * as React from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { BansTable } from './bans-table'
import { ReportsTable } from './reports-table'
import { AppealsTable } from './appeals-table'
import { AnnouncementsTable } from './announcements-table'
import { AuditLogsTable } from './audit-logs-table'
import { IpBlocksTable } from './ip-blocks-table'
import { Shield, Flag, AlertTriangle, Megaphone, FileText, WifiOff } from 'lucide-react'

export function ModerationTabs() {
  return (
    <Tabs defaultValue="bans" className="w-full">
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="bans">
          <Shield className="h-4 w-4 mr-2" /> Banlar
        </TabsTrigger>
        <TabsTrigger value="reports">
          <Flag className="h-4 w-4 mr-2" /> Raporlar
        </TabsTrigger>
        <TabsTrigger value="appeals">
          <AlertTriangle className="h-4 w-4 mr-2" /> İtirazlar
        </TabsTrigger>
        <TabsTrigger value="announcements">
          <Megaphone className="h-4 w-4 mr-2" /> Duyurular
        </TabsTrigger>
        <TabsTrigger value="audit">
          <FileText className="h-4 w-4 mr-2" /> Denetim Kayıtları
        </TabsTrigger>
        <TabsTrigger value="ip-blocks">
          <WifiOff className="h-4 w-4 mr-2" /> IP Engellemeleri
        </TabsTrigger>
      </TabsList>

      <TabsContent value="bans" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <BansTable />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reports" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <ReportsTable />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="appeals" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <AppealsTable />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="announcements" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <AnnouncementsTable />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="audit" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <AuditLogsTable />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="ip-blocks" className="mt-4">
        <Card>
          <CardContent className="p-0">
            <IpBlocksTable />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

// Need Tabs component
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'