module.exports = {
  apps: [
    {
      name: 'vc-admin-panel',
      script: 'npm',
      args: 'start',
      cwd: 'C:\\vc-web1\\panel',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        NEXT_PUBLIC_APP_URL: 'https://panel.vcchats.com',
        NEXTAUTH_URL: 'https://panel.vcchats.com',
        // NEXTAUTH_SECRET will be set via .env.production
        // GOOGLE_CLIENT_ID will be set via .env.production
        // GOOGLE_CLIENT_SECRET will be set via .env.production
        // ADMIN_EMAILS will be set via .env.production
        VC_SERVER_URL: 'http://localhost:3000',
        VC_STORE_PATH: '..\\data\\store.json',
        VC_WS_URL: 'ws://localhost:3000',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
      error_file: 'C:\\logs\\vc-admin-panel-error.log',
      out_file: 'C:\\logs\\vc-admin-panel-out.log',
      log_file: 'C:\\logs\\vc-admin-panel-combined.log',
      time: true,
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      kill_timeout: 5000,
      listen_timeout: 10000,
      restart_delay: 4000,
      max_restarts: 10,
      min_uptime: '10s',
      windowsHide: false,
    },
  ],
}