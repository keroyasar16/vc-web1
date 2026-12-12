# VC Admin Panel - Windows Server 2022 Deployment Guide

Bu rehber, VC Admin Panel'i **Windows Server 2022** üzerinde PM2 ve Nginx/IIS ile dağıtmak için adım adım talimatları içerir.

## 🖥️ Sistem Gereksinimleri

- **Windows Server 2022** (Standard/Datacenter)
- **Node.js 20+** (LTS önerilir)
- **PM2** (Process Manager)
- **Nginx** veya **IIS** (Reverse Proxy için)
- **Cloudflare** hesabı (SSL için önerilir)

## 📋 Ön Hazırlık

### 1. Node.js Kurulumu
```powershell
# Chocolatey ile (önerilen)
choco install nodejs-lts --version=20

# Veya resmi installer'dan: https://nodejs.org/en/download/
# Kurulum sonrası PowerShell'i yeniden başlatın
node --version  # v20.x.x olmalı
```

### 2. PM2 Kurulumu
```powershell
npm install -g pm2
pm2 --version
```

### 3. Git Kurulumu (opsiyonel)
```powershell
choco install git
```

### 4. Nginx Kurulumu (Reverse Proxy için)
```powershell
# Chocolatey ile
choco install nginx

# Nginx'i servis olarak kur
cd "C:\Program Files\nginx"
.\nginx.exe -s install

# Servisi başlat
Start-Service nginx
```

**Alternatif: IIS + URL Rewrite + ARR**
- IIS Manager > Add Roles > Web Server (IIS) > Application Development > CGI
- URL Rewrite Module 2.1 indirip kurun: https://www.iis.net/downloads/microsoft/url-rewrite
- Application Request Routing (ARR) 3.0 kurun: https://www.iis.net/downloads/microsoft/application-request-routing

## 🚀 Dağıtım Adımları

### 1. Repository'yi Klonlayın
```powershell
# PowerShell (Administrator) olarak açın
git clone https://github.com/keroyasar16/vc-web1.git D:\kero\vc-web1
cd D:\kero\vc-web1\panel
```

### 2. Ortam Değişkenlerini Yapılandırın
```powershell
Copy-Item .env.example .env.production
notepad .env.production
```

**`.env.production` içeriğini şunlarla doldurun:**
```env
NEXT_PUBLIC_APP_URL=https://panel.vcchats.com
NEXTAUTH_URL=https://panel.vcchats.com
NODE_ENV=production

# OpenSSL yerine PowerShell ile secret üretin:
# [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
NEXTAUTH_SECRET=your-generated-32-char-secret-here

GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

ADMIN_EMAILS=admin@vcchats.com,your-email@gmail.com

VC_SERVER_URL=http://localhost:3000
VC_STORE_PATH=..\data\store.json
VC_WS_URL=ws://localhost:3000
```

### 3. Otomatik Dağıtım (Önerilen)
```powershell
# Script'i çalıştırılabilir yapın
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Dağıtım scriptini çalıştırın
.\deploy.ps1
```

### 4. Manuel Dağıtım (Alternatif)
```powershell
# Bağımlılıkları yükle
npm ci --only=production

# Derle
npm run build

# PM2 ile başlat
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 5. Nginx Yapılandırması
```powershell
# nginx-windows.conf dosyasını kopyalayın
Copy-Item nginx-windows.conf "C:\nginx\conf\nginx.conf"

# SSL sertifikaları için dizin oluşturun
New-Item -ItemType Directory -Path "C:\nginx\ssl" -Force

# Cloudflare Origin Certificate kullanıyorsanız:
# Cloudflare Dashboard > SSL/TLS > Origin Server > Create Certificate
# Oluşan .pem ve .key dosyalarını C:\nginx\ssl\ klasörüne koyun
# panel.vcchats.com.pem ve panel.vcchats.com.key olarak adlandırın

# Nginx'i test edin ve yeniden yükleyin
nginx -t
nginx -s reload
```

### 6. IIS Yapılandırması (Nginx yerine IIS kullanıyorsanız)
```powershell
# IIS Manager'ı açın (inetmgr)

# 1. Yeni Web Site oluşturun:
#    - Site name: vc-admin-panel
#    - Physical path: D:\kero\vc-web1\panel
#    - Binding: HTTPS, port 443, Host name: panel.vcchats.com
#    - SSL Certificate: Cloudflare/Let's Encrypt sertifikası seçin

# 2. Application Request Routing (ARR) ayarları:
#    - Server node > Application Request Routing Cache > Server Proxy Settings
#    - "Enable proxy" işaretleyin
#    - "Reverse rewrite host in response headers" işaretleyin

# 3. web.config dosyası zaten panel klasöründe hazır
#    - IIS otomatik olarak okuyacak

# 4. Uygulama havuzu ayarları:
#    - .NET CLR Version: No Managed Code
#    - Managed Pipeline Mode: Integrated
#    - Identity: ApplicationPoolIdentity (veya özel kullanıcı)

# 5. URL Rewrite kuralları web.config içinde tanımlı
```

### 7. Cloudflare DNS ve SSL Ayarları
1. **DNS Records**:
   - Type: `A`
   - Name: `panel`
   - IPv4 address: `132.126.64.169`
   - Proxy status: **Proxied** (Turuncu bulut ikonu)

2. **SSL/TLS Settings**:
   - Overview: **Full (Strict)**
   - Edge Certificates:
     - Always Use HTTPS: **On**
     - Automatic HTTPS Rewrites: **On**
     - Minimum TLS Version: **TLS 1.2**

3. **SSL/TLS > Origin Server**:
   - Origin CA Certificate oluşturun (Nginx için)
   - Veya "Authenticated Origin Pulls" aktif edin

### 8. Windows Firewall
```powershell
# HTTP/HTTPS için gelen trafiğe izin ver
New-NetFirewallRule -DisplayName "HTTP (80)" -Direction Inbound -LocalPort 80 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "HTTPS (443)" -Direction Inbound -LocalPort 443 -Protocol TCP -Action Allow

# Eğer Nginx/IIS farklı portta ise o port için de ekleyin
```

### 9. VC Server Bağlantısı
Panel, VC sunucusunun `store.json` dosyasını okur. VC sunucusu aynı makinedeyse:
```powershell
# VC sunucusunun data klasörünün yolunu kontrol edin
# ecosystem.config.js içinde VC_STORE_PATH doğru mu?
# Varsayılan: ..\data\store.json (panel klasörünün bir üstünden data)
```

## 🔧 Yönetim Komutları

```powershell
# PM2 Durumu
pm2 status

# Logları izle
pm2 logs vc-admin-panel

# Yeniden başlat
pm2 restart vc-admin-panel

# Durdur
pm2 stop vc-admin-panel

# Kaynak kullanımı
pm2 monit

# Tüm süreçleri listele
pm2 list

# PM2'yi Windows servisi olarak kur (otomatik başlangıç)
npm install -g pm2-windows-service
pm2-service-install
```

## 📁 Dosya Yapısı (Windows)
```
D:\
├── kero\vc-web1\
│   ├── panel\                 # Admin panel kaynak kodları
│   │   ├── .env.production    # Üretim ortam değişkenleri
│   │   ├── ecosystem.config.js # PM2 yapılandırması
│   │   ├── web.config         # IIS yapılandırması
│   │   └── ...
│   └── data\
│       └── store.json         # VC sunucu verileri (panel bunu okur)
├── nginx\
│   ├── conf\nginx.conf        # Nginx yapılandırması
│   └── ssl\                   # SSL sertifikaları
└── logs\
    ├── vc-admin-panel-error.log
    ├── vc-admin-panel-out.log
    └── vc-admin-panel-combined.log
```

## ❗ Sorun Giderme

### Panel "502 Bad Gateway" hatası veriyor
```powershell
# 1. PM2 çalışıyor mu?
pm2 status

# 2. Port 3001 dinleniyor mu?
netstat -an | findstr :3001

# 3. Uygulama logları
pm2 logs vc-admin-panel --lines 100

# 4. Nginx/IIS logları
# Nginx: C:\nginx\logs\error.log
# IIS: C:\inetpub\logs\LogFiles\W3SVC1\
```

### "NEXTAUTH_SECRET" hatası
```powershell
# Yeni secret üretin:
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
# Sonucu .env.production'a yapıştırın ve pm2 restart vc-admin-panel yapın
```

### Google OAuth "redirect_uri_mismatch"
- Google Cloud Console > APIs & Services > Credentials
- Authorized redirect URIs'e ekleyin:
  `https://panel.vcchats.com/api/auth/callback/google`

### WebSocket bağlantısı çalışmıyor
- Nginx/IIS WebSocket proxy ayarlarını kontrol edin
- `VC_WS_URL` .env.production'da `ws://localhost:3000` mi?
- Firewall'da 3000 portuna izin verilmiş mi?

### PM2 başlangıçta başlamıyor
```powershell
# PM2 startup'ı tekrar kurun
pm2 unstartup
pm2 startup
pm2 save
```

## 📞 Destek

Sorunlar için:
1. `pm2 logs vc-admin-panel` çıktısını inceleyin
2. Nginx/IIS hata loglarını kontrol edin
3. `.env.production` dosyasındaki tüm değişkenlerin dolu olduğundan emin olun

---

**Not**: Bu rehber Windows Server 2022 için optimize edilmiştir. Farklı Windows sürümlerinde küçük farklar olabilir.