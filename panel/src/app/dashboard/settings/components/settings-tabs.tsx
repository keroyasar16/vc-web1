'use client'

import * as React from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Avatar } from '@/components/ui/avatar'
import { User, Shield, Bell, Palette, Key, Database, Globe, Save, Loader2 } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'

export function SettingsTabs() {
  const { theme, setTheme } = useTheme()
  const { data: session } = useSession()
  const [saving, setSaving] = React.useState(false)
  const [notifications, setNotifications] = React.useState({
    email: true,
    push: true,
    reports: true,
    bans: true,
    appeals: true,
    announcements: false,
  })
  const [security, setSecurity] = React.useState({
    twoFactor: false,
    sessionTimeout: 30,
    loginAlerts: true,
  })
  const [appearance, setAppearance] = React.useState({
    theme: 'system',
    density: 'comfortable',
    animations: true,
  })

  const handleSave = async (section: string) => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 1000))
    setSaving(false)
    // TODO: Show toast notification
    console.log(`${section} saved`)
  }

  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="profile">
          <User className="h-4 w-4 mr-2" /> Profil
        </TabsTrigger>
        <TabsTrigger value="security">
          <Shield className="h-4 w-4 mr-2" /> Güvenlik
        </TabsTrigger>
        <TabsTrigger value="notifications">
          <Bell className="h-4 w-4 mr-2" /> Bildirimler
        </TabsTrigger>
        <TabsTrigger value="appearance">
          <Palette className="h-4 w-4 mr-2" /> Görünüm
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" /> Profil Bilgileri
            </CardTitle>
            <CardDescription>Genel profil bilgilerinizi güncelleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar
                src={session?.user?.image}
                name={session?.user?.name || 'Admin'}
                size="xl"
              />
              <div className="flex-1">
                <Label htmlFor="displayName">Görünen Ad</Label>
                <Input id="displayName" defaultValue={session?.user?.name} />
                <Label htmlFor="email" className="mt-4">E-posta</Label>
                <Input id="email" type="email" defaultValue={session?.user?.email} disabled />
                <p className="text-sm text-muted-foreground mt-1">E-posta adresi Google hesabınızdan alınır</p>
              </div>
            </div>
            <Separator />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="bio">Hakkında</Label>
                <textarea
                  id="bio"
                  className="input min-h-[100px] resize-y"
                  placeholder="Kendiniz hakkında kısa bir açıklama..."
                  defaultValue="VC Admin Panel yöneticisi"
                />
              </div>
              <div>
                <Label htmlFor="timezone">Zaman Dilimi</Label>
                <select id="timezone" className="input">
                  <option value="Europe/Istanbul">İstanbul (GMT+3)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>
            <Button onClick={() => handleSave('profile')} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Kaydet
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security" className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" /> Güvenlik Ayarları
            </CardTitle>
            <CardDescription>Hesap güvenliğinizi güçlendirin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">İki Faktörlü Kimlik Doğrulama (2FA)</h4>
                <p className="text-sm text-muted-foreground">Hesabınıza ekstra bir güvenlik katmanı ekleyin</p>
              </div>
              <Switch
                checked={security.twoFactor}
                onCheckedChange={checked => setSecurity(prev => ({ ...prev, twoFactor: checked }))}
                disabled={saving}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Oturum Zaman Aşımı</h4>
                <p className="text-sm text-muted-foreground">Kullanılmayan oturumların otomatik kapatılma süresi</p>
              </div>
              <select
                className="input w-40"
                value={security.sessionTimeout}
                onChange={e => setSecurity(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
                disabled={saving}
              >
                <option value={15}>15 dakika</option>
                <option value={30}>30 dakika</option>
                <option value={60}>1 saat</option>
                <option value={120}>2 saat</option>
                <option value={480}>8 saat</option>
              </select>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Giriş Uyarıları</h4>
                <p className="text-sm text-muted-foreground">Yeni cihazdan giriş yapıldığında e-posta bildirimi alın</p>
              </div>
              <Switch
                checked={security.loginAlerts}
                onCheckedChange={checked => setSecurity(prev => ({ ...prev, loginAlerts: checked }))}
                disabled={saving}
              />
            </div>
            <Separator />
            <div>
              <h4 className="font-medium mb-4">API Anahtarları</h4>
              <p className="text-sm text-muted-foreground mb-4">Harici entegrasyonlar için API anahtarları yönetin</p>
              <Button variant="outline" className="w-fit">
                <Key className="h-4 w-4 mr-2" />
                API Anahtarlarını Yönet
              </Button>
            </div>
            <Button onClick={() => handleSave('security')} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Güvenlik Ayarlarını Kaydet
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notifications" className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" /> Bildirim Tercihleri
            </CardTitle>
            <CardDescription>Hangi olaylarda bildirim almak istediğinizi seçin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(notifications).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</h4>
                  <p className="text-sm text-muted-foreground">
                    {key === 'email' && 'E-posta ile bildirim alın'}
                    {key === 'push' && 'Tarayıcı push bildirimleri'}
                    {key === 'reports' && 'Yeni rapor bildirimleri'}
                    {key === 'bans' && 'Yeni ban bildirimleri'}
                    {key === 'appeals' && 'Yeni itiraz bildirimleri'}
                    {key === 'announcements' && 'Yeni duyuru bildirimleri'}
                  </p>
                </div>
                <Switch
                  checked={notifications[key as keyof typeof notifications]}
                  onCheckedChange={checked => setNotifications(prev => ({ ...prev, [key]: checked }))}
                  disabled={saving}
                />
              </div>
            ))}
            <Separator />
            <Button onClick={() => handleSave('notifications')} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Bildirim Ayarlarını Kaydet
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="appearance" className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" /> Görünüm Ayarları
            </CardTitle>
            <CardDescription>Panelinizin görünümünü kişiselleştirin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label>Tema</Label>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {[
                  { value: 'light', label: 'Açık', icon: '☀️' },
                  { value: 'dark', label: 'Koyu', icon: '🌙' },
                  { value: 'system', label: 'Sistem', icon: '💻' },
                ].map(t => (
                  <button
                    key={t.value}
                    onClick={() => {
                      setAppearance(prev => ({ ...prev, theme: t.value }))
                      setTheme(t.value)
                    }}
                    className={cn(
                      'p-4 rounded-lg border-2 transition-all',
                      appearance.theme === t.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <div className="text-2xl mb-2">{t.icon}</div>
                    <div className="font-medium">{t.label}</div>
                  </button>
                ))}
              </div>
            </div>
            <Separator />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Yoğunluk</Label>
                <select
                  className="input mt-2"
                  value={appearance.density}
                  onChange={e => setAppearance(prev => ({ ...prev, density: e.target.value }))}
                >
                  <option value="compact">Kompakt</option>
                  <option value="comfortable">Rahat</option>
                  <option value="spacious">Geniş</option>
                </select>
              </div>
              <div>
                <Label>Animasyonlar</Label>
                <div className="flex items-center justify-between mt-2">
                  <span>Açık/Kapalı</span>
                  <Switch
                    checked={appearance.animations}
                    onCheckedChange={checked => setAppearance(prev => ({ ...prev, animations: checked }))}
                  />
                </div>
              </div>
            </div>
            <Separator />
            <Button onClick={() => handleSave('appearance')} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Görünüm Ayarlarını Kaydet
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

// Need Switch and Separator components
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'