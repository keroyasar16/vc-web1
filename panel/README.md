# VC Admin Panel

Modern, full-featured admin panel for VC Chat application. Built with Next.js 14, TypeScript, Tailwind CSS, and NextAuth.js.

## Features

### 🎯 Core Features
- **Dashboard** - Real-time statistics, recent activity, quick actions, server status
- **User Management** - Search, filter, paginate, ban/unban, view details
- **Server Management** - View all servers, member counts, channels, roles
- **Moderation Suite** - Bans, reports, appeals, announcements, audit logs, IP blocks
- **Analytics** - Growth charts, distribution charts, real-time activity monitoring
- **Settings** - Profile, security (2FA), notifications, appearance (dark/light mode)

### 🔐 Authentication
- Google OAuth 2.0 integration
- Admin email allowlist
- JWT-based sessions (30-day expiry)
- Middleware protection for all dashboard routes

### 🎨 UI/UX
- Modern, responsive design with Tailwind CSS
- Dark/Light/System theme support
- Accessible components (Radix UI primitives)
- Real-time updates via WebSocket
- Loading skeletons and smooth animations

### 📊 Data Integration
- Direct read access to VC server's `store.json`
- Real-time WebSocket connection for live updates
- No separate database required (optional PostgreSQL for panel's own data)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Auth**: NextAuth.js v4
- **Charts**: Recharts
- **Tables**: TanStack Table v8
- **Icons**: Lucide React
- **Date**: date-fns
- **Validation**: Zod
- **Deployment**: PM2 + Nginx/IIS + Cloudflare

## Quick Start

### Prerequisites
- Node.js 20+
- VC Server running (for `store.json` access)
- Google Cloud Console project (for OAuth)

### Local Development

```bash
# Navigate to panel directory
cd panel

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit .env.local with your values
# Required: NEXTAUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAILS

# Start development server
npm run dev
```

Panel will be available at `http://localhost:3001`

## Production Deployment

### Option 1: Windows Server 2022 (Your Environment) 🪟
**See [README-WINDOWS.md](./README-WINDOWS.md) for detailed Windows Server 2022 deployment guide.**

Key files for Windows:
- `deploy.ps1` - PowerShell deployment script
- `ecosystem.config.js` - PM2 config with Windows paths
- `nginx-windows.conf` - Nginx config for Windows
- `web.config` - IIS configuration alternative

Quick Windows deploy:
```powershell
# Run as Administrator
cd D:\kero\vc-web1\panel
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\deploy.ps1
```

### Option 2: Linux/Ubuntu (Generic)
```bash
# Clone repository
git clone https://github.com/keroyasar16/vc-web1.git
cd vc-web1/panel

# Configure environment
cp .env.example .env.production
# Edit .env.production with production values

# Deploy
chmod +x deploy.sh
./deploy.sh

# Configure Nginx (see nginx.conf)
sudo cp nginx.conf /etc/nginx/sites-available/panel.vcchats.com
sudo ln -s /etc/nginx/sites-available/panel.vcchats.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### Option 3: Docker
```bash
# Create .env file from .env.production
cp .env.production .env

# Create external network
docker network create vc-network

# Deploy
docker-compose up -d
```

## Project Structure

```
panel/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── auth/         # NextAuth endpoints
│   │   │   ├── dashboard/    # Dashboard stats
│   │   │   ├── users/        # User management
│   │   │   ├── servers/      # Server management
│   │   │   ├── moderation/   # Moderation tools
│   │   │   └── analytics/    # Analytics data
│   │   ├── dashboard/        # Dashboard pages
│   │   │   ├── users/
│   │   │   ├── servers/
│   │   │   ├── moderation/
│   │   │   ├── analytics/
│   │   │   └── settings/
│   │   ├── login/            # Login page
│   │   ├── layout.tsx        # Root layout
│   │   ├── providers.tsx     # Session/Theme providers
│   │   └── middleware.ts     # Auth middleware
│   ├── components/
│   │   ├── ui/               # Base UI components
│   │   ├── layout/           # Layout components (Sidebar, Header)
│   │   └── charts/           # Chart components
│   ├── lib/
│   │   ├── auth.ts           # NextAuth configuration
│   │   ├── vc-api.ts         # VC Server API client
│   │   └── utils.ts          # Utility functions
│   ├── hooks/                # Custom React hooks
│   ├── types/                # TypeScript types
│   └── styles/               # Global styles
├── public/                   # Static assets
├── ecosystem.config.js       # PM2 configuration
├── nginx.conf               # Nginx config (Linux)
├── nginx-windows.conf       # Nginx config (Windows)
├── web.config               # IIS configuration
├── Dockerfile               # Docker build
├── docker-compose.yml       # Docker Compose
├── deploy.sh                # Linux deploy script
├── deploy.ps1               # Windows deploy script
├── .env.example             # Environment template
├── README.md                # This file
└── README-WINDOWS.md        # Windows Server 2022 guide
```

## API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Overview statistics

### Users
- `GET /api/users` - Paginated user list
- `GET /api/users/[id]` - User details

### Servers
- `GET /api/servers` - Paginated server list
- `GET /api/servers/[id]` - Server details

### Moderation
- `GET /api/moderation/bans` - Ban list
- `GET /api/moderation/reports` - Report list
- `GET /api/moderation/appeals` - Appeal list
- `GET /api/moderation/announcements` - Announcements
- `GET /api/moderation/audit` - Audit logs
- `GET /api/moderation/ip-blocks` - IP blocks

### Analytics
- `GET /api/analytics/growth` - Growth charts
- `GET /api/analytics/distribution` - Distribution data
- `GET /api/analytics/realtime` - Real-time metrics

## VC Server Integration

The panel reads directly from the VC server's `store.json` file:

```typescript
// Server-side only - direct file access
import { vcApi } from '@/lib/vc-api'

const users = await vcApi.getUsers()
const servers = await vcApi.getServers()
const stats = await vcApi.getDashboardStats()
```

Real-time updates via WebSocket:
```typescript
// Client-side
import { vcApi } from '@/lib/vc-api'

const unsubscribe = vcApi.onWebSocketEvent((event) => {
  // Handle real-time updates
})
```

## Security Considerations

1. **Admin Access Control**: Only emails in `ADMIN_EMAILS` can sign in
2. **HTTPS Only**: Enforced via Cloudflare SSL
3. **Security Headers**: Configured in Nginx/IIS
4. **Session Security**: HttpOnly, Secure, SameSite cookies
5. **Rate Limiting**: Recommended for API routes
6. **Environment Variables**: Never commit `.env.production`

## Monitoring & Logs

```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs vc-admin-panel

# Nginx logs (Linux)
sudo tail -f /var/log/nginx/access.log

# Nginx logs (Windows)
type C:\nginx\logs\error.log

# IIS logs
C:\inetpub\logs\LogFiles\W3SVC1\
```

## Customization

### Adding New Pages
1. Create page in `src/app/dashboard/your-page/`
2. Add navigation item in `Sidebar` component
3. Create API routes if needed

### Theming
Modify `tailwind.config.ts` for:
- Color palette
- Typography
- Spacing
- Border radius

### Components
All UI components in `src/components/ui/` are customizable and follow Radix UI patterns.

## Troubleshooting

### Common Issues

**Panel shows "Unauthorized"**
- Check `ADMIN_EMAILS` includes your Google account email
- Verify Google OAuth credentials
- Check `NEXTAUTH_SECRET` is set

**Real-time updates not working**
- Ensure VC server WebSocket is accessible at `VC_WS_URL`
- Check firewall allows WebSocket connections
- Verify `VC_WS_URL` in `.env.production`

**Nginx/IIS 502 Bad Gateway**
- Check PM2 process is running: `pm2 status`
- Verify port 3001 is correct in proxy config
- Check application logs: `pm2 logs vc-admin-panel`

**Build fails**
- Clear `.next` cache: `rm -rf .next` (Linux) / `Remove-Item .next -Recurse -Force` (Windows)
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 20+)

## License

MIT License - see LICENSE file for details.

## Support

For issues and feature requests, please open a GitHub issue.

---

**VC Admin Panel** - Built for VC Chat Community