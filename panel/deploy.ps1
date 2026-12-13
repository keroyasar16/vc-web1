<#
.SYNOPSIS
    VC Admin Panel Deployment Script for Windows Server 2022
.DESCRIPTION
    Deploys the VC Admin Panel using PM2 on Windows Server 2022
.NOTES
    Run as Administrator in PowerShell
    Execution Policy: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
#>

param(
    [string]$PanelPath = "C:\vc-web1\panel",
    [string]$LogPath = "C:\logs"
)

# Colors for output
$Green = [ConsoleColor]::Green
$Yellow = [ConsoleColor]::Yellow
$Red = [ConsoleColor]::Red
$Blue = [ConsoleColor]::Cyan
$Default = [ConsoleColor]::Gray

function Write-Status {
    param([string]$Message, [ConsoleColor]$Color = $Default)
    $originalColor = $Host.UI.RawUI.ForegroundColor
    $Host.UI.RawUI.ForegroundColor = $Color
    Write-Host $Message
    $Host.UI.RawUI.ForegroundColor = $originalColor
}

function Write-Info { param([string]$Message) Write-Status "[INFO] $Message" $Green }
function Write-Warn { param([string]$Message) Write-Status "[WARN] $Message" $Yellow }
function Write-ErrorMsg { param([string]$Message) Write-Status "[ERROR] $Message" $Red }
function Write-Step { param([string]$Message) Write-Status "==== $Message ====" $Blue }

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-ErrorMsg "Bu script Administrator yetkileriyle çalıştırılmalıdır!"
    Write-Host "PowerShell'i 'Yönetici olarak çalıştır' seçeneğiyle açın."
    exit 1
}

Write-Step "VC Admin Panel Deployment - Windows Server 2022"

# Create log directory
if (-not (Test-Path $LogPath)) {
    New-Item -ItemType Directory -Path $LogPath -Force | Out-Null
    Write-Info "Log dizini oluşturuldu: $LogPath"
}

# Check panel directory
if (-not (Test-Path $PanelPath)) {
    Write-ErrorMsg "Panel dizini bulunamadı: $PanelPath"
    Write-Host "Önce repository'yi klonlayın:"
    Write-Host "  git clone https://github.com/keroyasar16/vc-web1.git"
    exit 1
}

Set-Location $PanelPath

# Check .env.production
$envFile = Join-Path $PanelPath ".env.production"
if (-not (Test-Path $envFile)) {
    Write-Warn ".env.production bulunamadı. Şablondan oluşturuluyor..."
    Copy-Item (Join-Path $PanelPath ".env.example") $envFile
    Write-ErrorMsg "Lütfen .env.production dosyasını gerçek değerlerinizle güncelleyin!"
    Write-Host "Gerekli değişkenler:"
    Write-Host "  - NEXTAUTH_SECRET (oluştur: [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 })))"
    Write-Host "  - GOOGLE_CLIENT_ID"
    Write-Host "  - GOOGLE_CLIENT_SECRET"
    Write-Host "  - ADMIN_EMAILS"
    exit 1
}

# Check Node.js
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-ErrorMsg "Node.js bulunamadı! Lütfen Node.js 20+ yükleyin."
    Write-Host "İndir: https://nodejs.org/en/download/"
    exit 1
}
Write-Info "Node.js sürümü: $nodeVersion"

# Check PM2
$pm2Version = pm2 --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Info "PM2 yükleniyor..."
    npm install -g pm2
    if ($LASTEXITCODE -ne 0) {
        Write-ErrorMsg "PM2 yüklenemedi!"
        exit 1
    }
}
Write-Info "PM2 sürümü: $pm2Version"

# Install dependencies
Write-Step "Bağımlılıklar yükleniyor..."
npm ci --production
if ($LASTEXITCODE -ne 0) {
    Write-ErrorMsg "Bağımlılık yükleme başarısız!"
    exit 1
}

# Build application
Write-Step "Uygulama derleniyor..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-ErrorMsg "Derleme başarısız!"
    exit 1
}

# Copy static files for standalone output
Write-Step "Standalone dosyalar kopyalanıyor..."
$standaloneDir = Join-Path $PanelPath ".next\standalone"
if (Test-Path (Join-Path $PanelPath ".next\static")) {
    Copy-Item -Path (Join-Path $PanelPath ".next\static") -Destination (Join-Path $standaloneDir ".next\static") -Recurse -Force
}
if (Test-Path (Join-Path $PanelPath "public")) {
    Copy-Item -Path (Join-Path $PanelPath "public") -Destination (Join-Path $standaloneDir "public") -Recurse -Force
}

# Setup PM2 startup (Windows)
Write-Step "PM2 startup yapılandırılıyor..."
pm2 startup 2>$null | Out-Null

# Stop existing process
Write-Step "Mevcut PM2 süreci durduruluyor..."
pm2 stop "vc-admin-panel" 2>$null | Out-Null
pm2 delete "vc-admin-panel" 2>$null | Out-Null

# Start with PM2
Write-Step "Uygulama PM2 ile başlatılıyor..."
pm2 start ecosystem.config.js --env production
if ($LASTEXITCODE -ne 0) {
    Write-ErrorMsg "PM2 başlatma başarısız!"
    exit 1
}

# Save PM2 process list
Write-Step "PM2 süreç listesi kaydediliyor..."
pm2 save

# Show status
Write-Step "Dağıtım tamamlandı! PM2 durumu:"
pm2 status

Write-Host ""
Write-Step "SONRAKI ADIMLAR:"
Write-Host "1. Nginx veya IIS Reverse Proxy yapılandırın (nginx-windows.conf bakın)"
Write-Host "2. Cloudflare DNS: panel.vcchats.com -> A kaydı -> 132.126.64.169 (Proxy: ON)"
Write-Host "3. Cloudflare SSL: Full (Strict) modu"
Write-Host "4. Test: https://panel.vcchats.com"
Write-Host ""
Write-Host "Faydalı komutlar:"
Write-Host "  pm2 status                    - Durum kontrol"
Write-Host "  pm2 logs vc-admin-panel       - Logları gör"
Write-Host "  pm2 restart vc-admin-panel    - Yeniden başlat"
Write-Host "  pm2 monit                     - Kaynak izleme"
Write-Host ""
Write-Host "Windows Servis olarak kurulum (opsiyonel):"
Write-Host "  pm2-installer install         - PM2'yi Windows servisi olarak kur"
