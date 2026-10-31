# IDEA LAB — FastAPI Backend

## Quick Start (Local Dev)

```bash
# 1. Create virtual env
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy and fill env vars
cp .env.example .env
# Edit .env with your DB URL, JWT secret, Cloudinary keys etc.

# 4. Start PostgreSQL (or use Docker)
docker-compose up db redis -d

# 5. Run migrations
alembic upgrade head

# 6. Start dev server
uvicorn app.main:app --reload --port 8000
```

Open **http://localhost:8000/api/docs** to see all endpoints in Swagger UI.

---

## Docker (Full Stack)

```bash
docker-compose up --build
```

Services:
| Service  | URL                        |
|----------|----------------------------|
| API      | http://localhost:8000      |
| Swagger  | http://localhost:8000/api/docs |
| Postgres | localhost:5432             |
| Redis    | localhost:6379             |

---

## First Login

On first startup the server auto-seeds:
- **Super Admin** → email/password from `.env` (`FIRST_SUPERADMIN_EMAIL` / `FIRST_SUPERADMIN_PASSWORD`)
- Default site settings, section config, and ad zones

Change the password immediately after first login.

---

## Migrations

```bash
# Auto-generate a new migration after model changes
alembic revision --autogenerate -m "describe_change"

# Apply
alembic upgrade head

# Roll back one step
alembic downgrade -1
```

---

## Project Structure

```
backend/
├── app/
│   ├── main.py            ← FastAPI app + lifespan seeding
│   ├── config.py          ← Settings from .env
│   ├── database.py        ← Async SQLAlchemy engine
│   ├── models/            ← All ORM models
│   ├── schemas/           ← All Pydantic schemas
│   ├── routers/
│   │   ├── auth.py        ← /api/v1/auth/*
│   │   ├── public.py      ← /api/v1/public/*
│   │   └── admin/         ← /api/v1/admin/*
│   ├── dependencies/      ← JWT guards, DB session
│   ├── services/          ← Auth, Cloudinary, Audit, Email
│   └── utils/             ← Security, Pagination
├── alembic/               ← Migrations
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```

---

## API Endpoints Summary

| Group | Base Path | Auth |
|-------|-----------|------|
| Auth | `/api/v1/auth/` | None |
| Public | `/api/v1/public/` | None |
| Admin Dashboard | `/api/v1/admin/dashboard/` | JWT |
| Admin Events | `/api/v1/admin/events/` | JWT |
| Admin Projects | `/api/v1/admin/projects/` | JWT |
| Admin Members | `/api/v1/admin/members/` | JWT |
| Admin Facilities | `/api/v1/admin/facilities/` | JWT |
| Admin Ads | `/api/v1/admin/ads/` | JWT |
| Admin Innovations | `/api/v1/admin/innovations/` | JWT |
| Admin Media | `/api/v1/admin/media/` | JWT |
| Admin Settings | `/api/v1/admin/settings/` | JWT |
| Admin Users | `/api/v1/admin/users/` | JWT (Super Admin) |
