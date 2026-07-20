# IDEA LAB — Full-Stack Web Application
## Complete Plan · Tech Stack · PRD · Architecture

> **Project**: Saveetha Engineering College — IDEA LAB Portal  
> **Version**: 1.0  
> **Date**: June 2025  
> **Stack**: React + Vite · FastAPI · PostgreSQL

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Requirements Document (PRD)](#2-product-requirements-document)
3. [Tech Stack](#3-tech-stack)
4. [System Architecture](#4-system-architecture)
5. [Database Schema](#5-database-schema)
6. [API Design](#6-api-design)
7. [Project Folder Structure](#7-project-folder-structure)
8. [Frontend — Vite + React](#8-frontend--vite--react)
9. [Backend — FastAPI](#9-backend--fastapi)
10. [Admin Portal — Features & Workflow](#10-admin-portal--features--workflow)
11. [Authentication Flow](#11-authentication-flow)
12. [Implementation Roadmap](#12-implementation-roadmap)
13. [Deployment Strategy](#13-deployment-strategy)
14. [Environment Variables](#14-environment-variables)

---

## 1. Executive Summary

The IDEA LAB Portal is a **full-stack web application** for Saveetha Engineering College's Innovation and Entrepreneurship Lab. It serves two audiences:

| Audience | Interface | Purpose |
|----------|-----------|---------|
| Public / Students | `idealab.saveetha.ac.in` | Browse events, projects, members, submit innovations |
| Admin / Faculty | `idealab.saveetha.ac.in/admin` | Manage all content, ads, display, and site settings |

All content on the public site is **fully dynamic** — driven by the PostgreSQL database and controlled entirely from the Admin Portal without touching code.

---

## 2. Product Requirements Document

### 2.1 Goals

- **G1** — Provide a dynamic public-facing portal for IDEA LAB content
- **G2** — Give admins a no-code interface to add, edit, delete all content
- **G3** — Support banner/sidebar advertisement management
- **G4** — Allow display customization (theme, layout, visibility toggles)
- **G5** — Ensure secure, role-based access control (RBAC)

---

### 2.2 User Roles

| Role | Access |
|------|--------|
| **Super Admin** | Full access — manage admins, all content, settings |
| **Content Admin** | Add/edit/delete events, projects, members, facilities |
| **Ad Manager** | Manage ads only |
| **Viewer (Public)** | Read-only access to public site; submit innovation form |

---

### 2.3 Functional Requirements

#### Public Site (FR-P)

| ID | Requirement |
|----|-------------|
| FR-P1 | Display homepage with hero, stats, vision/mission |
| FR-P2 | List all events (attended & organised) with filtering |
| FR-P3 | Display projects with search and tag filter |
| FR-P4 | Show lab facilities with images and descriptions |
| FR-P5 | Show Idea Lab member profiles with roles |
| FR-P6 | Innovation submission form (name, dept, idea, file upload) |
| FR-P7 | Display ads in designated zones (banner, sidebar, footer) |
| FR-P8 | Contact section with location map |
| FR-P9 | Responsive — works on mobile, tablet, desktop |

#### Admin Portal (FR-A)

| ID | Requirement |
|----|-------------|
| FR-A1 | Secure login with JWT — separate `/admin` route |
| FR-A2 | Dashboard with stats (total projects, events, members, innovations) |
| FR-A3 | **Content Manager** — CRUD for Events, Projects, Members, Facilities |
| FR-A4 | **Media Manager** — Upload/delete images, documents |
| FR-A5 | **Ad Manager** — Create/pause/delete ads, set zones and schedules |
| FR-A6 | **Innovations Inbox** — View/export submitted innovations |
| FR-A7 | **Display Settings** — Toggle section visibility, reorder sections |
| FR-A8 | **Site Settings** — Update hero text, stats, contact info, logos |
| FR-A9 | **Admin User Manager** (Super Admin only) — Create/remove admin accounts |
| FR-A10 | Activity log — track who changed what and when |

---

### 2.4 Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | API response time < 300ms for all GET endpoints |
| NFR-2 | JWT tokens expire in 24h; refresh tokens valid 7 days |
| NFR-3 | All passwords hashed with bcrypt (cost factor ≥ 12) |
| NFR-4 | File uploads limited to 10MB; accepted: jpg, png, pdf, mp4 |
| NFR-5 | Admin routes protected at both frontend (React Router) and backend (FastAPI dependency) |
| NFR-6 | Database migrations managed via Alembic — no manual SQL |
| NFR-7 | CORS restricted to known frontend origins |
| NFR-8 | All API endpoints return standardised JSON error responses |

---

### 2.5 Out of Scope (v1.0)

- Student login / personalized dashboards
- Payment gateway for events
- Live chat support
- Mobile app

---

## 3. Tech Stack

### 3.1 Frontend

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Build Tool | **Vite** | 5.x | Fast dev server + HMR + build |
| UI Framework | **React** | 18.x | Component-based UI |
| Language | **TypeScript** | 5.x | Type safety |
| Styling | **Tailwind CSS** | 3.x | Utility-first CSS |
| UI Components | **shadcn/ui** | Latest | Pre-built accessible components |
| Routing | **React Router v6** | 6.x | Client-side routing + guards |
| State Management | **Zustand** | 4.x | Lightweight global state |
| Server State | **TanStack Query** | 5.x | API caching, refetch, mutations |
| HTTP Client | **Axios** | 1.x | API calls with interceptors |
| Form Handling | **React Hook Form** | 7.x | Performant forms |
| Validation | **Zod** | 3.x | Schema validation |
| Charts | **Recharts** | 2.x | Admin dashboard analytics |
| Rich Text | **Tiptap** | 2.x | WYSIWYG content editor |
| File Upload | **React Dropzone** | Latest | Drag-and-drop uploads |
| Icons | **Lucide React** | Latest | Icon library |
| Notifications | **Sonner** | Latest | Toast notifications |
| Date Utils | **Day.js** | Latest | Date formatting |

---

### 3.2 Backend

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Framework | **FastAPI** | 0.111.x | REST API + auto OpenAPI docs |
| Language | **Python** | 3.11+ | Backend language |
| ASGI Server | **Uvicorn** | Latest | Production ASGI server |
| ORM | **SQLAlchemy** | 2.x | Database abstraction |
| Migrations | **Alembic** | Latest | Schema versioning |
| Auth | **python-jose** | Latest | JWT creation & validation |
| Password | **Passlib + bcrypt** | Latest | Password hashing |
| File Storage | **Cloudinary SDK** | Latest | Image/file uploads |
| Email | **FastAPI-Mail** | Latest | Innovation submission notifications |
| Validation | **Pydantic v2** | 2.x | Request/response schemas |
| CORS | **FastAPI CORS Middleware** | Built-in | Cross-origin resource sharing |
| Env Vars | **python-dotenv** | Latest | `.env` file loading |
| Task Queue | **Celery + Redis** | Latest | Background tasks (email, exports) |

---

### 3.3 Database

| Category | Technology | Purpose |
|----------|-----------|---------|
| Primary DB | **PostgreSQL 16** | All structured data |
| Cache | **Redis 7** | Session cache, Celery broker |
| ORM | SQLAlchemy 2.0 (async) | Async queries with asyncpg |
| Driver | **asyncpg** | Async PostgreSQL driver |

---

### 3.4 DevOps & Infrastructure

| Category | Technology | Purpose |
|----------|-----------|---------|
| Containerisation | **Docker + Docker Compose** | Local dev + prod parity |
| Reverse Proxy | **Nginx** | Serve frontend, proxy API |
| CI/CD | **GitHub Actions** | Auto test + deploy on push |
| Deployment | **Railway** or **Render** | Managed PostgreSQL + app hosting |
| File CDN | **Cloudinary** | Image optimisation & CDN |
| Monitoring | **Sentry** | Error tracking |

---

## 4. System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT BROWSER                             │
│                                                                     │
│   ┌──────────────────────────┐   ┌──────────────────────────────┐  │
│   │     PUBLIC SITE          │   │       ADMIN PORTAL           │  │
│   │  React + Vite            │   │  React + Vite (/admin)       │  │
│   │  idealab.saveetha.ac.in  │   │  /admin (protected route)    │  │
│   └────────────┬─────────────┘   └──────────────┬───────────────┘  │
└────────────────┼──────────────────────────────────┼─────────────────┘
                 │  HTTPS                           │  HTTPS + JWT
                 ▼                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          NGINX (Reverse Proxy)                      │
│   /api/* → FastAPI :8000          /* → Vite build (static files)   │
└─────────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        FASTAPI BACKEND                              │
│                                                                     │
│   ┌─────────────┐  ┌──────────────┐  ┌───────────────────────┐    │
│   │  Auth Router │  │ Public Router│  │   Admin Router        │    │
│   │  /api/auth   │  │ /api/public  │  │   /api/admin          │    │
│   └─────────────┘  └──────────────┘  └───────────────────────┘    │
│                                                                     │
│   ┌──────────────────────────────────────────────────────────┐     │
│   │  Dependency Injection · JWT Middleware · CORS · Logging  │     │
│   └──────────────────────────────────────────────────────────┘     │
│                                                                     │
│   ┌──────────────────┐   ┌─────────────┐   ┌────────────────┐     │
│   │  SQLAlchemy ORM  │   │   Celery     │   │  Cloudinary    │     │
│   └────────┬─────────┘   └──────┬──────┘   └───────┬────────┘     │
└────────────┼──────────────────────┼──────────────────┼─────────────┘
             │                      │                  │
             ▼                      ▼                  ▼
     ┌──────────────┐      ┌────────────────┐   ┌─────────────┐
     │  PostgreSQL  │      │     Redis       │   │  Cloudinary │
     │  (Primary DB)│      │  (Cache/Queue) │   │  (CDN/Media)│
     └──────────────┘      └────────────────┘   └─────────────┘
```

---

### 4.1 Request Lifecycle

```
User visits /projects
    │
    ├── React Router renders <ProjectsPage />
    │
    ├── TanStack Query checks cache
    │     ├── HIT  → render immediately from cache
    │     └── MISS → Axios GET /api/public/projects
    │
    ├── FastAPI receives request
    │     ├── CORS middleware validates origin
    │     ├── Router matches endpoint
    │     ├── SQLAlchemy async query → PostgreSQL
    │     └── Returns Pydantic-validated JSON
    │
    └── React renders project cards
```

---

### 4.2 Admin Request Lifecycle

```
Admin edits project title → clicks "Save"
    │
    ├── React Hook Form validates with Zod schema
    │
    ├── Axios PATCH /api/admin/projects/{id}
    │     └── Authorization: Bearer <JWT>
    │
    ├── FastAPI: verify_admin_token() dependency
    │     ├── INVALID → 401 Unauthorized
    │     └── VALID → proceed
    │
    ├── SQLAlchemy updates DB row
    │
    ├── Activity Log: INSERT into audit_logs
    │
    ├── Returns updated project JSON
    │
    └── TanStack Query invalidates "projects" cache
          → Public site auto-refreshes
```

---

## 5. Database Schema

### 5.1 Entity Relationship Overview

```
admin_users ──< audit_logs
     │
     ▼
site_settings (1 row)
section_visibility (1 row per section)

events ──< event_media
projects ──< project_media ──< project_tags
members ──< member_skills
facilities ──< facility_images
innovations (submissions)
ads ──── ad_zones
media_library
```

---

### 5.2 Table Definitions

```sql
-- ══════════════════════════════════════
--  ADMIN USERS
-- ══════════════════════════════════════
CREATE TABLE admin_users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    full_name     VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(50) NOT NULL DEFAULT 'content_admin',
                  -- roles: super_admin | content_admin | ad_manager
    is_active     BOOLEAN DEFAULT TRUE,
    last_login    TIMESTAMP,
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  AUDIT LOG
-- ══════════════════════════════════════
CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id    UUID REFERENCES admin_users(id),
    action      VARCHAR(50) NOT NULL,  -- CREATE | UPDATE | DELETE | LOGIN
    entity_type VARCHAR(100),          -- 'project' | 'event' | 'ad' etc.
    entity_id   UUID,
    old_value   JSONB,
    new_value   JSONB,
    ip_address  VARCHAR(45),
    created_at  TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  SITE SETTINGS
-- ══════════════════════════════════════
CREATE TABLE site_settings (
    id                  INTEGER PRIMARY KEY DEFAULT 1,
    site_name           VARCHAR(255) DEFAULT 'IDEA LAB',
    tagline             VARCHAR(500),
    hero_description    TEXT,
    contact_email       VARCHAR(255),
    contact_phone       VARCHAR(50),
    contact_address     TEXT,
    stat_projects       INTEGER DEFAULT 0,
    stat_events         INTEGER DEFAULT 0,
    stat_members        INTEGER DEFAULT 0,
    stat_patents        INTEGER DEFAULT 0,
    vision_text         TEXT,
    mission_text        TEXT,
    sec_logo_url        VARCHAR(500),
    dcw_logo_url        VARCHAR(500),
    aicte_logo_url      VARCHAR(500),
    primary_color       VARCHAR(7) DEFAULT '#00d4ff',
    updated_at          TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  SECTION VISIBILITY & ORDER
-- ══════════════════════════════════════
CREATE TABLE section_config (
    id           SERIAL PRIMARY KEY,
    section_key  VARCHAR(100) UNIQUE NOT NULL,
    -- keys: hero|stats|vision|events|projects|facilities|members|submit|contact
    label        VARCHAR(100),
    is_visible   BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    updated_at   TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  EVENTS
-- ══════════════════════════════════════
CREATE TABLE events (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title         VARCHAR(500) NOT NULL,
    type          VARCHAR(50) NOT NULL,  -- 'attended' | 'organised'
    description   TEXT,
    event_date    DATE NOT NULL,
    venue         VARCHAR(500),
    organizer     VARCHAR(255),
    prize_won     VARCHAR(255),
    participants  INTEGER,
    thumbnail_url VARCHAR(500),
    is_featured   BOOLEAN DEFAULT FALSE,
    is_visible    BOOLEAN DEFAULT TRUE,
    tags          TEXT[],
    created_by    UUID REFERENCES admin_users(id),
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  PROJECTS
-- ══════════════════════════════════════
CREATE TABLE projects (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title         VARCHAR(500) NOT NULL,
    description   TEXT,
    department    VARCHAR(255),
    team_members  TEXT[],
    tech_stack    TEXT[],
    category      VARCHAR(100),  -- IoT | AI/ML | EdTech | GreenTech etc.
    status        VARCHAR(50) DEFAULT 'active',
    year          SMALLINT,
    thumbnail_url VARCHAR(500),
    github_url    VARCHAR(500),
    demo_url      VARCHAR(500),
    is_featured   BOOLEAN DEFAULT FALSE,
    is_visible    BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_by    UUID REFERENCES admin_users(id),
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  MEMBERS
-- ══════════════════════════════════════
CREATE TABLE members (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name     VARCHAR(255) NOT NULL,
    role          VARCHAR(255) NOT NULL,  -- Faculty In-charge | Student Lead etc.
    department    VARCHAR(255),
    batch         VARCHAR(50),
    email         VARCHAR(255),
    linkedin_url  VARCHAR(500),
    photo_url     VARCHAR(500),
    bio           TEXT,
    member_type   VARCHAR(50) DEFAULT 'student', -- faculty | student | alumni
    is_active     BOOLEAN DEFAULT TRUE,
    is_visible    BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_by    UUID REFERENCES admin_users(id),
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  LAB FACILITIES
-- ══════════════════════════════════════
CREATE TABLE facilities (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(255) NOT NULL,
    description   TEXT,
    icon_emoji    VARCHAR(10),
    image_url     VARCHAR(500),
    is_visible    BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_by    UUID REFERENCES admin_users(id),
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  INNOVATION SUBMISSIONS
-- ══════════════════════════════════════
CREATE TABLE innovations (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submitter_name   VARCHAR(255) NOT NULL,
    submitter_email  VARCHAR(255),
    department       VARCHAR(255),
    roll_number      VARCHAR(100),
    idea_title       VARCHAR(500) NOT NULL,
    idea_description TEXT NOT NULL,
    problem_statement TEXT,
    solution_approach TEXT,
    attachment_url   VARCHAR(500),
    status           VARCHAR(50) DEFAULT 'pending',
                     -- pending | reviewed | approved | rejected
    admin_notes      TEXT,
    reviewed_by      UUID REFERENCES admin_users(id),
    reviewed_at      TIMESTAMP,
    submitted_at     TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  ADS
-- ══════════════════════════════════════
CREATE TABLE ad_zones (
    id          SERIAL PRIMARY KEY,
    zone_key    VARCHAR(100) UNIQUE NOT NULL,
    -- banner_top | banner_bottom | sidebar_right | footer_strip
    label       VARCHAR(100),
    dimensions  VARCHAR(50)   -- '728x90' | '300x250' etc.
);

CREATE TABLE ads (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title        VARCHAR(255) NOT NULL,
    zone_id      INTEGER REFERENCES ad_zones(id),
    image_url    VARCHAR(500),
    link_url     VARCHAR(500),
    alt_text     VARCHAR(500),
    start_date   DATE,
    end_date     DATE,
    is_active    BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    impressions  INTEGER DEFAULT 0,
    clicks       INTEGER DEFAULT 0,
    created_by   UUID REFERENCES admin_users(id),
    created_at   TIMESTAMP DEFAULT NOW(),
    updated_at   TIMESTAMP DEFAULT NOW()
);

-- ══════════════════════════════════════
--  MEDIA LIBRARY
-- ══════════════════════════════════════
CREATE TABLE media_library (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name      VARCHAR(255) NOT NULL,
    original_name  VARCHAR(255),
    file_type      VARCHAR(50),   -- image | pdf | video
    mime_type      VARCHAR(100),
    cloudinary_id  VARCHAR(500),
    url            VARCHAR(500) NOT NULL,
    thumbnail_url  VARCHAR(500),
    file_size_kb   INTEGER,
    width          INTEGER,
    height         INTEGER,
    uploaded_by    UUID REFERENCES admin_users(id),
    created_at     TIMESTAMP DEFAULT NOW()
);
```

---

## 6. API Design

### 6.1 Base URL

```
Production : https://api.idealab.saveetha.ac.in
Development: http://localhost:8000
```

All routes prefixed with `/api/v1/`

---

### 6.2 Public Endpoints (No Auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/public/site-settings` | Hero text, logos, contact info |
| GET | `/api/v1/public/sections` | Section visibility + order |
| GET | `/api/v1/public/events?type=attended&page=1&limit=12` | Paginated events |
| GET | `/api/v1/public/events/{id}` | Single event detail |
| GET | `/api/v1/public/projects?category=AI&page=1` | Paginated projects |
| GET | `/api/v1/public/projects/{id}` | Single project detail |
| GET | `/api/v1/public/members?type=faculty` | Members list |
| GET | `/api/v1/public/facilities` | Lab facilities |
| GET | `/api/v1/public/ads?zone=banner_top` | Active ads for a zone |
| POST | `/api/v1/public/innovations` | Submit innovation form |
| POST | `/api/v1/public/ads/{id}/impression` | Track ad impression |
| POST | `/api/v1/public/ads/{id}/click` | Track ad click |

---

### 6.3 Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Admin login → returns access + refresh token |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Invalidate refresh token |
| GET  | `/api/v1/auth/me` | Current admin user info |

---

### 6.4 Admin Endpoints (JWT Required)

#### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/dashboard/stats` | Counts, recent activity |

#### Content — Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/events` | All events (paginated + search) |
| POST | `/api/v1/admin/events` | Create event |
| PATCH | `/api/v1/admin/events/{id}` | Update event |
| DELETE | `/api/v1/admin/events/{id}` | Delete event |

#### Content — Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/projects` | All projects |
| POST | `/api/v1/admin/projects` | Create project |
| PATCH | `/api/v1/admin/projects/{id}` | Update project |
| DELETE | `/api/v1/admin/projects/{id}` | Delete project |
| PATCH | `/api/v1/admin/projects/reorder` | Update display order |

#### Content — Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/members` | All members |
| POST | `/api/v1/admin/members` | Add member |
| PATCH | `/api/v1/admin/members/{id}` | Update member |
| DELETE | `/api/v1/admin/members/{id}` | Remove member |

#### Ads Manager
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/ads` | All ads with zone + performance |
| POST | `/api/v1/admin/ads` | Create ad |
| PATCH | `/api/v1/admin/ads/{id}` | Update ad |
| DELETE | `/api/v1/admin/ads/{id}` | Delete ad |
| PATCH | `/api/v1/admin/ads/{id}/toggle` | Activate / Pause ad |

#### Innovations Inbox
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/innovations?status=pending` | View submissions |
| PATCH | `/api/v1/admin/innovations/{id}/status` | Mark reviewed/approved |
| GET | `/api/v1/admin/innovations/export` | Download CSV |

#### Display & Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/site-settings` | Get all settings |
| PATCH | `/api/v1/admin/site-settings` | Update any settings |
| PATCH | `/api/v1/admin/sections` | Toggle visibility, reorder |

#### Media Library
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/media` | List all uploaded files |
| POST | `/api/v1/admin/media/upload` | Upload file → Cloudinary |
| DELETE | `/api/v1/admin/media/{id}` | Delete from Cloudinary + DB |

#### Admin User Management (Super Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List admin users |
| POST | `/api/v1/admin/users` | Create admin user |
| PATCH | `/api/v1/admin/users/{id}` | Update role / deactivate |
| DELETE | `/api/v1/admin/users/{id}` | Remove admin user |

#### Audit Log
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/audit-logs?page=1&limit=20` | View activity log |

---

### 6.5 Standard Response Format

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 48
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token",
    "details": null
  }
}
```

---

## 7. Project Folder Structure

```
idealab/
├── frontend/                         # Vite + React app
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── api/                      # Axios API layer
│   │   │   ├── axios.ts              # Axios instance + interceptors
│   │   │   ├── public.api.ts         # Public endpoints
│   │   │   ├── admin.api.ts          # Admin endpoints
│   │   │   └── auth.api.ts           # Auth endpoints
│   │   │
│   │   ├── components/
│   │   │   ├── public/               # Public site components
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Hero.tsx
│   │   │   │   ├── StatsStrip.tsx
│   │   │   │   ├── EventCard.tsx
│   │   │   │   ├── ProjectBox.tsx
│   │   │   │   ├── MemberCard.tsx
│   │   │   │   ├── AdBanner.tsx
│   │   │   │   └── InnovationForm.tsx
│   │   │   │
│   │   │   ├── admin/                # Admin portal components
│   │   │   │   ├── AdminLayout.tsx   # Sidebar + topbar shell
│   │   │   │   ├── AdminSidebar.tsx
│   │   │   │   ├── DataTable.tsx     # Reusable table with actions
│   │   │   │   ├── ContentForm.tsx   # Generic create/edit form
│   │   │   │   ├── MediaPicker.tsx   # Pick from media library
│   │   │   │   ├── RichTextEditor.tsx
│   │   │   │   └── ConfirmDialog.tsx
│   │   │   │
│   │   │   └── ui/                   # shadcn/ui components
│   │   │
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── EventsPage.tsx
│   │   │   │   ├── ProjectsPage.tsx
│   │   │   │   ├── MembersPage.tsx
│   │   │   │   ├── FacilitiesPage.tsx
│   │   │   │   └── SubmitPage.tsx
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── LoginPage.tsx
│   │   │       ├── DashboardPage.tsx
│   │   │       ├── EventsManagerPage.tsx
│   │   │       ├── ProjectsManagerPage.tsx
│   │   │       ├── MembersManagerPage.tsx
│   │   │       ├── FacilitiesManagerPage.tsx
│   │   │       ├── AdsManagerPage.tsx
│   │   │       ├── InnovationsInboxPage.tsx
│   │   │       ├── MediaLibraryPage.tsx
│   │   │       ├── DisplaySettingsPage.tsx
│   │   │       ├── SiteSettingsPage.tsx
│   │   │       ├── UsersPage.tsx
│   │   │       └── AuditLogPage.tsx
│   │   │
│   │   ├── router/
│   │   │   ├── index.tsx             # All routes defined here
│   │   │   └── AdminGuard.tsx        # Protected route wrapper
│   │   │
│   │   ├── store/
│   │   │   ├── auth.store.ts         # Zustand: current admin user
│   │   │   └── ui.store.ts           # Zustand: sidebar open, theme
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useEvents.ts
│   │   │   ├── useProjects.ts
│   │   │   └── useAds.ts
│   │   │
│   │   ├── types/
│   │   │   ├── api.types.ts          # API response types
│   │   │   ├── event.types.ts
│   │   │   ├── project.types.ts
│   │   │   └── admin.types.ts
│   │   │
│   │   ├── lib/
│   │   │   ├── utils.ts
│   │   │   └── validators.ts         # Zod schemas
│   │   │
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
│
├── backend/                          # FastAPI app
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                   # FastAPI app entry point
│   │   ├── config.py                 # Settings from .env
│   │   ├── database.py               # Async SQLAlchemy engine + session
│   │   │
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── public.py
│   │   │   └── admin/
│   │   │       ├── __init__.py
│   │   │       ├── events.py
│   │   │       ├── projects.py
│   │   │       ├── members.py
│   │   │       ├── facilities.py
│   │   │       ├── ads.py
│   │   │       ├── innovations.py
│   │   │       ├── media.py
│   │   │       ├── settings.py
│   │   │       └── users.py
│   │   │
│   │   ├── models/                   # SQLAlchemy ORM models
│   │   │   ├── __init__.py
│   │   │   ├── admin_user.py
│   │   │   ├── event.py
│   │   │   ├── project.py
│   │   │   ├── member.py
│   │   │   ├── facility.py
│   │   │   ├── innovation.py
│   │   │   ├── ad.py
│   │   │   ├── media.py
│   │   │   ├── site_settings.py
│   │   │   └── audit_log.py
│   │   │
│   │   ├── schemas/                  # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── event.py
│   │   │   ├── project.py
│   │   │   ├── member.py
│   │   │   ├── ad.py
│   │   │   ├── innovation.py
│   │   │   └── response.py           # Standard API response wrappers
│   │   │
│   │   ├── services/                 # Business logic layer
│   │   │   ├── auth_service.py       # JWT creation, validation
│   │   │   ├── cloudinary_service.py # File upload/delete
│   │   │   ├── email_service.py      # Send emails via FastAPI-Mail
│   │   │   └── audit_service.py      # Write audit logs
│   │   │
│   │   ├── dependencies/
│   │   │   ├── auth.py               # get_current_admin(), require_super_admin()
│   │   │   └── db.py                 # get_db() session dependency
│   │   │
│   │   └── utils/
│   │       ├── security.py           # hash_password, verify_password
│   │       └── pagination.py
│   │
│   ├── alembic/                      # Database migrations
│   │   ├── versions/
│   │   │   ├── 001_initial_schema.py
│   │   │   └── 002_add_ad_zones.py
│   │   └── env.py
│   │
│   ├── tests/
│   │   ├── test_auth.py
│   │   ├── test_public_api.py
│   │   └── test_admin_api.py
│   │
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env
│
├── nginx/
│   └── nginx.conf
│
├── docker-compose.yml
├── docker-compose.prod.yml
└── README.md
```

---

## 8. Frontend — Vite + React

### 8.1 Setup Commands

```bash
# Create project
npm create vite@latest frontend -- --template react-ts
cd frontend

# Install dependencies
npm install react-router-dom @tanstack/react-query axios zustand
npm install react-hook-form zod @hookform/resolvers
npm install recharts @tiptap/react @tiptap/starter-kit
npm install react-dropzone sonner dayjs lucide-react
npm install -D tailwindcss postcss autoprefixer @types/node
npx tailwindcss init -p

# shadcn/ui
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input card table badge dialog
npx shadcn-ui@latest add sheet tabs select switch textarea
```

---

### 8.2 Axios Instance with JWT Interceptor

```typescript
// src/api/axios.ts
import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshed = await useAuthStore.getState().refreshToken();
      if (refreshed) return api.request(error.config);
      useAuthStore.getState().logout();
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

### 8.3 Route Structure

```typescript
// src/router/index.tsx
const routes = [
  // ── PUBLIC ROUTES ──────────────────────
  { path: '/',            element: <HomePage /> },
  { path: '/events',      element: <EventsPage /> },
  { path: '/projects',    element: <ProjectsPage /> },
  { path: '/members',     element: <MembersPage /> },
  { path: '/facilities',  element: <FacilitiesPage /> },
  { path: '/submit',      element: <SubmitPage /> },

  // ── ADMIN ROUTES ───────────────────────
  { path: '/admin/login', element: <LoginPage /> },
  {
    path: '/admin',
    element: <AdminGuard><AdminLayout /></AdminGuard>,
    children: [
      { index: true,                    element: <DashboardPage /> },
      { path: 'events',                 element: <EventsManagerPage /> },
      { path: 'projects',               element: <ProjectsManagerPage /> },
      { path: 'members',                element: <MembersManagerPage /> },
      { path: 'facilities',             element: <FacilitiesManagerPage /> },
      { path: 'ads',                    element: <AdsManagerPage /> },
      { path: 'innovations',            element: <InnovationsInboxPage /> },
      { path: 'media',                  element: <MediaLibraryPage /> },
      { path: 'settings/display',       element: <DisplaySettingsPage /> },
      { path: 'settings/site',          element: <SiteSettingsPage /> },
      { path: 'users',                  element: <UsersPage /> },
      { path: 'audit-log',              element: <AuditLogPage /> },
    ]
  }
];
```

---

### 8.4 Admin Route Guard

```typescript
// src/router/AdminGuard.tsx
export const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
};
```

---

## 9. Backend — FastAPI

### 9.1 Setup Commands

```bash
cd backend
python -m venv venv
source venv/bin/activate

pip install fastapi uvicorn[standard] sqlalchemy asyncpg alembic
pip install python-jose[cryptography] passlib[bcrypt]
pip install cloudinary python-multipart fastapi-mail
pip install pydantic-settings python-dotenv celery redis
pip install pytest httpx pytest-asyncio

# Start dev server
uvicorn app.main:app --reload --port 8000
```

---

### 9.2 main.py

```python
# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, public
from app.routers.admin import (
    events, projects, members, facilities,
    ads, innovations, media, settings, users
)

app = FastAPI(
    title="IDEA LAB API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://idealab.saveetha.ac.in", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Public
app.include_router(auth.router,   prefix="/api/v1/auth",         tags=["Auth"])
app.include_router(public.router, prefix="/api/v1/public",       tags=["Public"])

# Admin
app.include_router(events.router,      prefix="/api/v1/admin/events",      tags=["Admin - Events"])
app.include_router(projects.router,    prefix="/api/v1/admin/projects",    tags=["Admin - Projects"])
app.include_router(members.router,     prefix="/api/v1/admin/members",     tags=["Admin - Members"])
app.include_router(facilities.router,  prefix="/api/v1/admin/facilities",  tags=["Admin - Facilities"])
app.include_router(ads.router,         prefix="/api/v1/admin/ads",         tags=["Admin - Ads"])
app.include_router(innovations.router, prefix="/api/v1/admin/innovations", tags=["Admin - Innovations"])
app.include_router(media.router,       prefix="/api/v1/admin/media",       tags=["Admin - Media"])
app.include_router(settings.router,    prefix="/api/v1/admin/settings",    tags=["Admin - Settings"])
app.include_router(users.router,       prefix="/api/v1/admin/users",       tags=["Admin - Users"])
```

---

### 9.3 JWT Auth Dependency

```python
# app/dependencies/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.services.auth_service import decode_token
from app.database import get_db

security = HTTPBearer()

async def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    token = credentials.credentials
    payload = decode_token(token)  # raises 401 if invalid/expired
    admin = await db.get(AdminUser, payload["sub"])
    if not admin or not admin.is_active:
        raise HTTPException(status_code=401, detail="Admin not found")
    return admin

async def require_super_admin(
    admin: AdminUser = Depends(get_current_admin)
):
    if admin.role != "super_admin":
        raise HTTPException(status_code=403, detail="Super admin required")
    return admin
```

---

### 9.4 Example Admin Router

```python
# app/routers/admin/projects.py
from fastapi import APIRouter, Depends, status
from app.dependencies.auth import get_current_admin
from app.services.audit_service import log_action
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectOut

router = APIRouter(dependencies=[Depends(get_current_admin)])

@router.get("/", response_model=PagedResponse[ProjectOut])
async def list_projects(page: int = 1, limit: int = 20, db=Depends(get_db)):
    ...

@router.post("/", response_model=ProjectOut, status_code=201)
async def create_project(
    data: ProjectCreate,
    admin=Depends(get_current_admin),
    db=Depends(get_db)
):
    project = Project(**data.model_dump(), created_by=admin.id)
    db.add(project)
    await db.commit()
    await log_action(db, admin.id, "CREATE", "project", project.id, new_value=data.model_dump())
    return project

@router.patch("/{project_id}", response_model=ProjectOut)
async def update_project(project_id: UUID, data: ProjectUpdate, ...):
    ...

@router.delete("/{project_id}", status_code=204)
async def delete_project(project_id: UUID, ...):
    ...
```

---

## 10. Admin Portal — Features & Workflow

### 10.1 Admin Sidebar Navigation

```
IDEA LAB Admin
──────────────────────────
📊  Dashboard
──────────────────────────
CONTENT
  📅  Events
  🔬  Projects
  👥  Members
  🏛️  Lab Facilities
──────────────────────────
MARKETING
  📢  Ads Manager
──────────────────────────
SUBMISSIONS
  💡  Innovations Inbox
──────────────────────────
MEDIA
  🖼️  Media Library
──────────────────────────
SETTINGS
  🎨  Display Settings
  ⚙️  Site Settings
──────────────────────────
ADMIN
  👤  Users (Super Admin)
  📋  Audit Log
──────────────────────────
```

---

### 10.2 Dashboard Page

Displays:
- **Quick stats** — Total Events, Projects, Members, Pending Innovations
- **Recent Activity** — Last 10 audit log entries
- **Ads Performance** — Impressions vs Clicks this month (Recharts bar chart)
- **Latest Innovations** — 5 most recent submissions with status badges

---

### 10.3 Content Manager Workflow

```
Admin clicks "Events" in sidebar
    │
    ▼
Table of all events (title, type, date, status, actions)
    ├── [+ Add Event] button → opens slide-over form
    ├── [Edit ✏️] → populates form with existing data
    └── [Delete 🗑️] → ConfirmDialog → DELETE /api/v1/admin/events/{id}

Form fields for Event:
  - Title (text)
  - Type (attended / organised) [Select]
  - Date [DatePicker]
  - Description [RichTextEditor - Tiptap]
  - Thumbnail [MediaPicker - choose from library or upload new]
  - Tags [multi-input chips]
  - Featured? [Toggle]
  - Visible on site? [Toggle]

On Save:
  → POST or PATCH request
  → Toast: "Event saved successfully"
  → TanStack Query invalidates public events cache
  → Public site reflects change immediately
```

---

### 10.4 Ads Manager Workflow

```
Ad Zones defined:
  ┌─────────────────────────────────┐
  │         BANNER TOP (728x90)     │  ← banner_top
  ├────────────────────┬────────────┤
  │                    │  SIDEBAR   │  ← sidebar_right (300x250)
  │   CONTENT          │            │
  │                    │            │
  ├────────────────────┴────────────┤
  │         FOOTER STRIP (970x90)   │  ← footer_strip
  └─────────────────────────────────┘

Ads table shows:
  Title | Zone | Active | Start-End Dates | Impressions | Clicks | CTR | Actions

Add Ad form:
  - Ad title (internal name)
  - Select zone
  - Upload image (auto-sized per zone spec)
  - Link URL (where to go on click)
  - Alt text (accessibility)
  - Start date / End date
  - Active toggle

Active ads auto-expire after end_date via cron.
Public /api/v1/public/ads?zone=banner_top returns only active, unexpired ads.
```

---

### 10.5 Display Settings Workflow

```
Display Settings page shows all site sections as draggable rows:

  ⠿  ✅  Hero Section         [Toggle On/Off]
  ⠿  ✅  Stats Strip          [Toggle On/Off]
  ⠿  ✅  Vision & Mission     [Toggle On/Off]
  ⠿  ✅  Events               [Toggle On/Off]
  ⠿  ✅  Projects             [Toggle On/Off]
  ⠿  ✅  Lab Facilities       [Toggle On/Off]
  ⠿  ✅  Members              [Toggle On/Off]
  ⠿  ✅  Submit Innovation    [Toggle On/Off]
  ⠿  ✅  Contact              [Toggle On/Off]

Admin can:
  - Drag rows to reorder sections on public site
  - Toggle visibility on/off per section
  - Click [Save Order] → PATCH /api/v1/admin/sections

Public site reads section config and renders accordingly.
```

---

### 10.6 Site Settings Workflow

```
Site Settings form:
  GENERAL
    Site Name        [text input]
    Tagline          [text input]
    Hero Description [textarea]

  STATS
    Total Projects   [number]
    Events Organised [number]
    Total Members    [number]
    Patents Filed    [number]

  CONTENT
    Vision Text      [textarea]
    Mission Text     [textarea]

  CONTACT
    Email Address    [text]
    Phone Number     [text]
    Address          [textarea]

  LOGOS
    SEC Logo         [MediaPicker]
    DCW Logo         [MediaPicker]
    AICTE Logo       [MediaPicker]

  THEME
    Primary Color    [ColorPicker]

[Save Changes] → PATCH /api/v1/admin/site-settings
```

---

## 11. Authentication Flow

### 11.1 Login Flow

```
Admin submits email + password
    │
    ▼
POST /api/v1/auth/login
    │
    ├── FastAPI: verify email exists in admin_users
    ├── FastAPI: passlib.verify(password, hash)
    ├── On success:
    │     ├── Generate access_token (JWT, expires 24h)
    │     ├── Generate refresh_token (opaque, stored in DB, expires 7d)
    │     └── Return both tokens
    │
    ▼
Frontend:
    ├── Store access_token in Zustand (memory)
    ├── Store refresh_token in HttpOnly cookie (handled by browser)
    ├── Redirect → /admin (Dashboard)
    └── Update audit_log: action=LOGIN
```

### 11.2 Token Refresh Flow

```
Axios interceptor catches 401
    │
    ├── POST /api/v1/auth/refresh  (sends refresh_token cookie)
    │     ├── Valid → new access_token returned
    │     └── Invalid/expired → force logout → redirect /admin/login
    │
    ├── Retry original failed request with new token
    └── User never sees the interruption
```

---

## 12. Implementation Roadmap

### Phase 1 — Foundation (Week 1–2)

| Task | Owner | Status |
|------|-------|--------|
| Set up monorepo structure | Dev | ⬜ |
| Docker Compose with PostgreSQL + Redis | Dev | ⬜ |
| FastAPI app skeleton + CORS setup | Dev | ⬜ |
| Alembic initial migration (all tables) | Dev | ⬜ |
| Vite + React + TypeScript + Tailwind setup | Dev | ⬜ |
| Axios instance + TanStack Query setup | Dev | ⬜ |

### Phase 2 — Auth & Admin Shell (Week 3)

| Task | Owner | Status |
|------|-------|--------|
| Admin login endpoint + JWT service | Dev | ⬜ |
| Admin login page (React) | Dev | ⬜ |
| JWT interceptor + auto-refresh | Dev | ⬜ |
| AdminGuard protected routes | Dev | ⬜ |
| Admin layout (sidebar + topbar shell) | Dev | ⬜ |
| Seed first Super Admin account | Dev | ⬜ |

### Phase 3 — Public API + Site (Week 4–5)

| Task | Owner | Status |
|------|-------|--------|
| Public API endpoints (all GET routes) | Dev | ⬜ |
| Public homepage (dynamic from API) | Dev | ⬜ |
| Events page | Dev | ⬜ |
| Projects page | Dev | ⬜ |
| Members + Facilities pages | Dev | ⬜ |
| Innovation submission form + API | Dev | ⬜ |

### Phase 4 — Admin Content Management (Week 6–7)

| Task | Owner | Status |
|------|-------|--------|
| Dashboard stats + activity feed | Dev | ⬜ |
| Events CRUD (admin) | Dev | ⬜ |
| Projects CRUD (admin) | Dev | ⬜ |
| Members CRUD (admin) | Dev | ⬜ |
| Facilities CRUD (admin) | Dev | ⬜ |
| Innovations inbox | Dev | ⬜ |

### Phase 5 — Ads, Media & Settings (Week 8)

| Task | Owner | Status |
|------|-------|--------|
| Cloudinary integration | Dev | ⬜ |
| Media Library page | Dev | ⬜ |
| Ads Manager (all zones) | Dev | ⬜ |
| Ad display on public site | Dev | ⬜ |
| Display Settings (reorder + toggle) | Dev | ⬜ |
| Site Settings form | Dev | ⬜ |

### Phase 6 — Polish & Deploy (Week 9–10)

| Task | Owner | Status |
|------|-------|--------|
| Audit log page | Dev | ⬜ |
| Admin user management | Dev | ⬜ |
| Nginx config | Dev | ⬜ |
| GitHub Actions CI/CD | Dev | ⬜ |
| Deploy to Railway/Render | Dev | ⬜ |
| Domain + SSL setup | Dev | ⬜ |
| Sentry error monitoring | Dev | ⬜ |
| Final QA + UAT | Dev + Admin | ⬜ |

---

## 13. Deployment Strategy

### 13.1 Docker Compose (Development)

```yaml
# docker-compose.yml
version: '3.9'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: idealab_db
      POSTGRES_USER: idealab_user
      POSTGRES_PASSWORD: strongpassword
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  backend:
    build: ./backend
    command: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    volumes: [./backend:/app]
    env_file: ./backend/.env
    ports: ["8000:8000"]
    depends_on: [db, redis]

  frontend:
    build: ./frontend
    command: npm run dev -- --host
    volumes: [./frontend:/app, /app/node_modules]
    ports: ["5173:5173"]

  nginx:
    image: nginx:alpine
    volumes: [./nginx/nginx.conf:/etc/nginx/conf.d/default.conf]
    ports: ["80:80"]
    depends_on: [backend, frontend]

volumes:
  pgdata:
```

---

### 13.2 Production Deployment (Railway)

```
Railway Project
├── Service: PostgreSQL 16     → auto-provisioned managed DB
├── Service: Redis             → auto-provisioned
├── Service: FastAPI Backend   → Dockerfile, root=./backend
└── Service: Frontend          → Dockerfile, root=./frontend
                               → vite build → serve via nginx
```

### 13.3 Nginx Production Config

```nginx
server {
    listen 80;
    server_name idealab.saveetha.ac.in;

    # Serve React build
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API to FastAPI
    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # File size for uploads
    client_max_body_size 20M;
}
```

---

## 14. Environment Variables

### Backend `.env`

```env
# Database
DATABASE_URL=postgresql+asyncpg://idealab_user:strongpassword@db:5432/idealab_db

# Redis
REDIS_URL=redis://redis:6379/0

# JWT
JWT_SECRET_KEY=your-super-secret-key-minimum-32-chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
REFRESH_TOKEN_EXPIRE_DAYS=7

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (FastAPI-Mail)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=idealab@saveetha.ac.in
MAIL_PASSWORD=your_app_password
MAIL_FROM=IDEA LAB <idealab@saveetha.ac.in>

# App
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,https://idealab.saveetha.ac.in
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=IDEA LAB
VITE_CLOUDINARY_CLOUD=your_cloud_name
```

---

## Quick Start

```bash
# 1. Clone and setup
git clone https://github.com/your-org/idealab.git
cd idealab

# 2. Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start all services
docker-compose up --build

# 4. Run migrations
docker-compose exec backend alembic upgrade head

# 5. Create first Super Admin
docker-compose exec backend python -m app.scripts.create_superadmin

# 6. Access
#   Public site  → http://localhost
#   Admin portal → http://localhost/admin
#   API Docs     → http://localhost:8000/api/docs
```

---

*Document prepared for IDEA LAB · Saveetha Engineering College · v1.0*
