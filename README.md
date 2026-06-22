# TLB Testing Site

**Testing environment for the TLB PWA project** — Drupal v10.4.5 CMS + Admin Portal for attachment retrieval, deployable on Render with GitHub integration.

## Architecture

```
┌──────────────────────┐
│  Admin Portal        │  ← GitHub Pages (free static SPA)
│  (Attachment browser)│     Retrieves files from Drupal via JSON:API
└──────────┬───────────┘
           │ API calls
┌──────────▼───────────┐
│  Drupal v10.4.5 CMS  │  ← Render.com (free tier)
│  (File attachments,   │     PostgreSQL database
│   content types)      │
└──────────────────────┘
```

## Repo Structure

```
tlb-testing-site/
├── .github/workflows/
│   ├── deploy-drupal.yml          # Deploy Drupal to Render
│   └── deploy-admin-portal.yml    # Deploy admin portal to GitHub Pages
├── drupal/
│   ├── Dockerfile                 # PHP 8.3 Apache + Drupal 10.4.5
│   ├── docker-compose.yml         # Local dev environment
│   ├── config/sync/               # Drupal configuration (exported)
│   ├── custom-modules/            # Custom Drupal modules
│   └── custom-themes/             # Custom Drupal themes
├── admin-portal/
│   ├── index.html                 # SPA entry point
│   ├── css/style.css              # Styles
│   └── js/
│       ├── api.js                 # Drupal JSON:API client
│       └── app.js                 # Application logic
├── pwa-frontend/                  # PWA front-end (placeholder)
├── render.yaml                    # Render Blueprint (infra as code)
└── README.md
```

## Quick Start (Local Dev)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [GitHub CLI](https://cli.github.com/) (optional, for deployment)

### 1. Start Drupal Locally

```bash
cd drupal
docker compose up -d
```

Drupal will be available at **http://localhost:8080**.

### 2. Install Drupal

Visit `http://localhost:8080` and complete the web installer:
- Database type: **PostgreSQL**
- Database host: `db`
- Database name: `drupal`
- Database user: `drupal`
- Database password: `drupal`

### 3. Enable JSON:API

In Drupal admin → **Extend**, enable:
- **JSON:API** (core)
- **Basic Auth** or a token-based auth module

### 4. Test the Admin Portal

Open `admin-portal/index.html` directly in a browser, or serve it:
```bash
cd admin-portal && python3 -m http.server 8000
```

Set the API URL to `http://localhost:8080/jsonapi` and test the connection.

## Deploy to Render

1. Push this repo to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com) → **Blueprints**
3. Connect your GitHub repo
4. Render will auto-detect `render.yaml` and create:
   - **Drupal web service** (free tier, Docker)
   - **PostgreSQL database** (free tier, 1GB)
   - **Admin portal static site** (free tier)

### GitHub Pages

The admin portal auto-deploys to GitHub Pages via `.github/workflows/deploy-admin-portal.yml`.

1. Go to your repo **Settings → Pages**
2. Set source to **GitHub Actions**
3. The admin portal will be available at `https://echchoi.github.io/tlb-testing-site/`

## Testing the Drupal + Admin Portal Integration

1. **In Drupal**: Create a "Media" item with a file attachment (e.g., a PDF)
2. **In Admin Portal**: Click **Refresh** — the file appears in the attachments grid
3. **Click** on any attachment to see details and download the file

---

**Built by** Amoy Technology (安美科技)  
**Project:** TLB PWA — Progressive Web Application for Products & News
