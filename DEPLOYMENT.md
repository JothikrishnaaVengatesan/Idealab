# IDEA LAB WEB — Production Hosting Guide (Cloud VPS)

This guide walks you through deploying the complete IDEA LAB platform on your paid **Cloud VPS** (Hostinger VPS, DigitalOcean Droplet, AWS EC2, Hetzner, Linode, etc.) using **Docker Compose**.

> [!NOTE]
> **Zero Supabase Dependency**: The application is 100% self-hosted on your own server. Your database runs on your own PostgreSQL container, your backend runs on FastAPI, and media is stored directly on your server's persistent disk volume.

---

## Architecture Overview

```
                        Internet (Port 80 / 443)
                                  │
                                  ▼
                   ┌──────────────────────────────┐
                   │         Nginx Proxy          │
                   └──────┬────────────────┬──────┘
                          │                │
            /api/ & /uploads/              │  / (Web Pages)
                          │                │
                          ▼                ▼
             ┌─────────────────────────┐  ┌─────────────────────────┐
             │     FastAPI Backend     │  │     React Frontend      │
             │       (Port 8000)       │  │       (Port 5173)       │
             └────────────┬────────────┘  └─────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
 ┌──────────────────────┐    ┌──────────────────────┐
 │ PostgreSQL Database  │    │     Redis Cache      │
 │     (Port 5432)      │    │     (Port 6379)      │
 └──────────────────────┘    └──────────────────────┘
```

---

## Step 1: Connect to Your VPS

Open your terminal (PowerShell or Bash) and SSH into your VPS:
```bash
ssh root@YOUR_SERVER_IP
```

---

## Step 2: Install Docker (If Not Already Installed)

Run the official Docker convenience script:
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```
Verify Docker is ready:
```bash
docker --version
docker compose version
```

---

## Step 3: Clone or Copy Your Code to the VPS

```bash
git clone YOUR_GITHUB_REPOSITORY_URL idealab
cd idealab
```

---

## Step 4: Configure Passwords & Environment

Review `backend/.env` (or configure secrets):
```bash
nano backend/.env
```
Ensure your superadmin credentials and secret keys are set:
```env
FIRST_SUPERADMIN_EMAIL=admin@idealab.saveetha.ac.in
FIRST_SUPERADMIN_PASSWORD=YourStrongPasswordHere
JWT_SECRET_KEY=generate_a_random_32_character_string_here
```

---

## Step 5: Launch All Services

Run this single command from the project root:
```bash
docker compose up -d --build
```

### What Happens Automatically:
1. **PostgreSQL 16** starts with persistent data storage under the `pgdata` volume.
2. **Redis 7** starts and initializes health checks.
3. **FastAPI Backend** starts, connects to PostgreSQL, auto-creates all tables (`events`, `projects`, `members`, `facilities`, `ads`, `innovations`, `admin_users`, etc.), and seeds the default Super Admin.
4. **React Frontend** builds and launches with relative `/api/v1` routing.
5. **Nginx** starts on Port 80, cleanly reverse-proxying API calls and frontend traffic.

---

## Step 6: Verify Deployment

1. Open your browser and go to:
   - **Public Website**: `http://YOUR_SERVER_IP`
   - **Admin Portal**: `http://YOUR_SERVER_IP/admin`
   - **Interactive API Docs**: `http://YOUR_SERVER_IP/api/docs`

2. **Default Login**:
   - Email: `admin@idealab.saveetha.ac.in`
   - Password: `YourStrongPasswordHere` (or default `Admin@123`)

---

## Step 7: (Recommended) Point Domain & Add Free HTTPS / SSL

If you have a domain (e.g. `idealab.saveetha.ac.in`):

1. In your domain DNS manager (e.g., Cloudflare, GoDaddy, Hostinger DNS), add an **A Record**:
   - **Type**: `A`
   - **Name**: `@` (or `idealab`)
   - **Value**: `YOUR_SERVER_IP`

2. To enable free HTTPS with Certbot:
   ```bash
   apt update && apt install -y certbot python3-certbot-nginx
   certbot --nginx -d yourdomain.com
   ```

---

## Useful Maintenance Commands

| Action | Command |
| :--- | :--- |
| **Check container health** | `docker compose ps` |
| **View live logs** | `docker compose logs -f` |
| **View backend logs only** | `docker compose logs -f backend` |
| **Restart services** | `docker compose restart` |
| **Update code & rebuild** | `git pull && docker compose up -d --build` |
| **Stop all services** | `docker compose down` |
