import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from app.config import settings
from app.database import engine, AsyncSessionLocal, Base
from app.models import AdminUser, SiteSettings, SectionConfig, AdZone
from app.utils.security import hash_password

# Routers
from app.routers import auth, public
from app.routers.admin import (
    events, projects, members, facilities,
    ads, innovations, media, settings as admin_settings,
    users, dashboard
)


# ── STARTUP / SHUTDOWN ───────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables (dev only - use Alembic in prod)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed defaults
    async with AsyncSessionLocal() as db:
        await seed_defaults(db)

    yield

    await engine.dispose()


async def seed_defaults(db):
    """Seed the first super admin and default site data if not present."""

    # Super Admin
    result = await db.execute(
        select(AdminUser).where(AdminUser.email == settings.FIRST_SUPERADMIN_EMAIL)
    )
    if not result.scalar_one_or_none():
        admin = AdminUser(
            email=settings.FIRST_SUPERADMIN_EMAIL,
            full_name="Super Admin",
            password_hash=hash_password(settings.FIRST_SUPERADMIN_PASSWORD),
            role="super_admin",
        )
        db.add(admin)

    # Site Settings
    result = await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
    if not result.scalar_one_or_none():
        db.add(SiteSettings(
            id=1,
            site_name="IDEA LAB",
            tagline="Idea Development, Evaluating & Application",
            hero_description="A collaborative space where innovation meets execution.",
            vision_text="To be a premier centre of innovation and entrepreneurship.",
            mission_text="To provide an enabling environment for ideation, prototyping, and innovation.",
            stat_projects=120,
            stat_events=48,
            stat_members=200,
            stat_patents=15,
        ))

    # Section Config
    sections = [
        ("hero", "Hero Section", True, 1),
        ("stats", "Stats Strip", True, 2),
        ("vision", "Vision & Mission", True, 3),
        ("events", "Events", True, 4),
        ("projects", "Projects", True, 5),
        ("facilities", "Lab Facilities", True, 6),
        ("members", "Members", True, 7),
        ("submit", "Submit Innovation", True, 8),
        ("contact", "Contact", True, 9),
    ]
    for key, label, visible, order in sections:
        exists = await db.execute(
            select(SectionConfig).where(SectionConfig.section_key == key)
        )
        if not exists.scalar_one_or_none():
            db.add(SectionConfig(section_key=key, label=label, is_visible=visible, display_order=order))

    # Ad Zones
    zones = [
        ("banner_top", "Banner Top", "728x90"),
        ("sidebar_right", "Sidebar Right", "300x250"),
        ("footer_strip", "Footer Strip", "970x90"),
        ("banner_bottom", "Banner Bottom", "728x90"),
    ]
    for zone_key, label, dims in zones:
        exists = await db.execute(
            select(AdZone).where(AdZone.zone_key == zone_key)
        )
        if not exists.scalar_one_or_none():
            db.add(AdZone(zone_key=zone_key, label=label, dimensions=dims))

    await db.commit()


# ── APP INSTANCE ─────────────────────────────────────
app = FastAPI(
    title="IDEA LAB API",
    description="Backend API for Saveetha Engineering College IDEA LAB Portal",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── STATIC UPLOADS ──────────────────────────────────
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ── PUBLIC ROUTES ────────────────────────────────────
app.include_router(auth.router,   prefix="/api/v1/auth",    tags=["Auth"])
app.include_router(public.router, prefix="/api/v1/public",  tags=["Public"])

# ── ADMIN ROUTES ─────────────────────────────────────
ADMIN = "/api/v1/admin"
app.include_router(dashboard.router,       prefix=f"{ADMIN}/dashboard",   tags=["Admin · Dashboard"])
app.include_router(events.router,          prefix=f"{ADMIN}/events",      tags=["Admin · Events"])
app.include_router(projects.router,        prefix=f"{ADMIN}/projects",    tags=["Admin · Projects"])
app.include_router(members.router,         prefix=f"{ADMIN}/members",     tags=["Admin · Members"])
app.include_router(facilities.router,      prefix=f"{ADMIN}/facilities",  tags=["Admin · Facilities"])
app.include_router(ads.router,             prefix=f"{ADMIN}/ads",         tags=["Admin · Ads"])
app.include_router(innovations.router,     prefix=f"{ADMIN}/innovations", tags=["Admin · Innovations"])
app.include_router(media.router,           prefix=f"{ADMIN}/media",       tags=["Admin · Media"])
app.include_router(admin_settings.router,  prefix=f"{ADMIN}/settings",    tags=["Admin · Settings"])
app.include_router(users.router,           prefix=f"{ADMIN}/users",       tags=["Admin · Users"])


@app.get("/", tags=["Health"])
async def root():
    return {"message": "IDEA LAB API is running 🚀", "docs": "/api/docs"}


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}
