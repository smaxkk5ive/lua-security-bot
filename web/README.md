# Lua Security Web Dashboard

Modern dark-themed dashboard for managing Lua scripts, access keys, Discord panels, and premium subscriptions.

## Features

- 🎨 **Modern Dark UI** - Inspired by keyforge.win, built with CSS custom properties
- 🔐 **Discord OAuth2** - Secure authentication with guild membership verification
- 📜 **Script Management** - Create, edit, delete scripts with Monaco-style code editor
- 🔑 **Key Generation** - Generate/revoke access keys with duration control
- 📊 **Discord Panels** - Configure access panels with channel/role selection
- 👑 **Premium Tiers** - Free / Premium / Ultra with feature comparison
- ⚙️ **Settings** - Profile, security (2FA), notifications, API keys, appearance
- 🛡️ **Admin Panel** - User management, audit logs, premium key generator

## Quick Start (Docker)

```bash
# 1. Clone and enter web directory
cd web

# 2. Copy environment template
cp .env.example .env
# Edit .env with your values

# 3. Build and run
docker compose up -d --build

# 4. Access at http://localhost:3000
```

## Deploy to Cloud

### Railway (Recommended)
```bash
# 1. Install Railway CLI
npm i -g @railway/cli

# 2. Login and deploy
railway login
railway init
railway up

# 3. Add environment variables in Railway dashboard
# 4. Set custom domain if needed
```

### Render
1. Connect GitHub repo at [dashboard.render.com](https://dashboard.render.com)
2. Create "Web Service"
3. Build command: `cd web && npm ci`
4. Start command: `node server.js`
5. Add environment variables

### Fly.io
```bash
# 1. Install flyctl
curl -L https://fly.io/install.sh | sh

# 2. Launch
cd web
fly launch

# 3. Set secrets
fly secrets set SESSION_SECRET=... API_SECRET=... DISCORD_CLIENT_SECRET=...

# 4. Deploy
fly deploy
```

### Any Docker Host (VPS, DigitalOcean, AWS, etc.)
```bash
# On your server
git clone https://github.com/your/repo.git
cd repo/web
cp .env.example .env
# Edit .env
docker compose up -d --build
```

## GitHub Actions Auto-Deploy

Workflows included in `.github/workflows/`:
- `deploy-railway.yml` - Deploy to Railway
- `deploy-render.yml` - Deploy to Render  
- `deploy-fly.yml` - Deploy to Fly.io

**Setup:**
1. Add secrets in GitHub Settings → Secrets → Actions:
   - `RAILWAY_TOKEN`, `RAILWAY_SERVICE`, `RAILWAY_PUBLIC_DOMAIN`
   - `RENDER_API_KEY`, `RENDER_SERVICE_ID`, `RENDER_SERVICE_URL`
   - `FLY_API_TOKEN`, `FLY_APP_NAME`
2. Push to main → auto-deploys

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | `production` |
| `WEB_PORT` | Yes | Port (default 3000) |
| `API_BASE` | Yes | Your API server URL |
| `API_SECRET` | Yes | Shared secret with API |
| `SESSION_SECRET` | Yes | 32+ char random string |
| `DISCORD_CLIENT_ID` | Yes | Discord OAuth2 Client ID |
| `DISCORD_CLIENT_SECRET` | Yes | Discord OAuth2 Client Secret |
| `DISCORD_CALLBACK_URL` | Yes | `https://your-domain.com/auth/discord/callback` |
| `REQUIRED_GUILD_ID` | No | Discord guild ID for access gate |
| `REQUIRED_GUILD_INVITE` | No | Discord invite URL |
| `OWNER_IDS` | No | Comma-separated Discord user IDs |

## Health Check

```bash
curl https://your-domain.com/health
# Returns: {"status":"ok","timestamp":1234567890}
```

## Project Structure

```
web/
├── server.js              # Express app entry point
├── package.json           # Dependencies
├── Dockerfile             # Multi-stage Docker build
├── docker-compose.yml     # Local development
├── .dockerignore          # Docker ignore rules
├── .env.example           # Environment template
├── public/
│   ├── css/main.css       # 2300+ lines dark theme
│   ├── js/main.js         # SPA logic (toasts, modals, tabs)
│   └── assets/favicon.svg
└── views/
    ├── layout.html        # Base template with sidebar
    ├── landing.html       # Public landing page
    ├── login.html         # Discord OAuth login
    ├── dashboard.html     # Main dashboard
    ├── scripts.html       # Script listing
    ├── script-editor.html # Code editor with preview
    ├── keys.html          # Key management
    ├── panels.html        # Discord panel config
    ├── premium.html       # Premium plans & comparison
    ├── settings.html      # User settings
    ├── admin.html         # Admin panel
    └── error.html         # Error pages
```

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Auth**: Passport.js + Discord Strategy (OAuth2)
- **Sessions**: express-session (memory store, use Redis for production)
- **Templating**: Custom template engine (no external deps)
- **Frontend**: Vanilla JS + CSS Custom Properties
- **Fonts**: JetBrains Mono, Space Grotesk (Google Fonts)
- **Icons**: Inline SVG (no icon fonts)

## Production Notes

1. **Use Redis for sessions** - Memory store loses sessions on restart
2. **Reverse proxy** - Put behind nginx/Traefik with SSL
3. **Rate limiting** - Add express-rate-limit for auth endpoints
4. **Monitoring** - Add logging (winston/pino) and metrics
5. **Database** - This dashboard calls your API server; ensure API is running

## License

Part of Lua Security Platform