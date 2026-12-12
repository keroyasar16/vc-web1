#!/bin/bash
# VC Admin Panel Deployment Script
# Run this on your VDS (132.126.64.169) to deploy the panel

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PANEL_DIR="/home/ubuntu/vc-web1/panel"
VC_DIR="/home/ubuntu/vc-web1"
LOG_DIR="/home/ubuntu/logs"
PM2_APP_NAME="vc-admin-panel"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  VC Admin Panel Deployment Script${NC}"
echo -e "${BLUE}========================================${NC}"

# Function to print status
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root. Run as ubuntu user."
   exit 1
fi

# Create log directory
mkdir -p "$LOG_DIR"

# Check if panel directory exists
if [ ! -d "$PANEL_DIR" ]; then
    print_error "Panel directory not found at $PANEL_DIR"
    print_status "Please clone the repository first:"
    echo "  git clone https://github.com/keroyasar16/vc-web1.git"
    exit 1
fi

cd "$PANEL_DIR"

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    print_warning ".env.production not found. Creating from template..."
    cp .env.example .env.production
    print_error "Please edit .env.production with your actual values before continuing!"
    echo "Required variables:"
    echo "  - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)"
    echo "  - GOOGLE_CLIENT_ID"
    echo "  - GOOGLE_CLIENT_SECRET"
    echo "  - ADMIN_EMAILS"
    exit 1
fi

# Install dependencies
print_status "Installing dependencies..."
npm ci --only=production

# Build the application
print_status "Building Next.js application..."
npm run build

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    print_status "Installing PM2 globally..."
    npm install -g pm2
fi

# Setup PM2 startup script (run once)
print_status "Setting up PM2 startup..."
pm2 startup systemd -u ubuntu --hp /home/ubuntu 2>/dev/null || true

# Stop existing PM2 process if running
print_status "Stopping existing PM2 process..."
pm2 stop "$PM2_APP_NAME" 2>/dev/null || true
pm2 delete "$PM2_APP_NAME" 2>/dev/null || true

# Start with PM2 using ecosystem config
print_status "Starting application with PM2..."
pm2 start ecosystem.config.js --env production

# Save PM2 process list
print_status "Saving PM2 process list..."
pm2 save

# Show status
print_status "Deployment complete! Showing PM2 status:"
pm2 status

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}Deployment successful!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "Next steps:"
echo "1. Configure Nginx (see nginx.conf)"
echo "2. Set up Cloudflare DNS for panel.vcchats.com"
echo "3. Enable Cloudflare SSL (Full/Strict mode)"
echo "4. Test the panel at https://panel.vcchats.com"
echo ""
echo "Useful commands:"
echo "  pm2 status              - Check status"
echo "  pm2 logs vc-admin-panel - View logs"
echo "  pm2 restart vc-admin-panel - Restart app"
echo "  pm2 monit               - Monitor resources"