# IDEA LAB — Saveetha Engineering College

Full-stack web portal for Innovation and Entrepreneurship Lab.

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: FastAPI + SQLAlchemy 2.0 (async) + Pydantic v2
- **Database**: PostgreSQL 16
- **Cache**: Redis 7
- **Proxy**: Nginx
- **Container**: Docker Compose

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/your-org/idealab.git
cd idealab

# 2. Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start all services
docker-compose up --build

# 4. Run database migrations
docker-compose exec backend alembic upgrade head

# 5. Create Super Admin account
docker-compose exec backend python -m app.scripts.create_superadmin

# 6. Access the app
#   Public site  → http://localhost
#   Admin portal → http://localhost/admin
#   API Docs     → http://localhost:8000/api/docs
```

## Project Structure

```
idealab/
├── frontend/          # React + Vite app
├── backend/           # FastAPI app
├── nginx/             # Reverse proxy config
├── docker-compose.yml # Development orchestration
└── README.md
```

## Default Credentials

- **Super Admin**: admin@idealab.saveetha.ac.in / Admin@123
