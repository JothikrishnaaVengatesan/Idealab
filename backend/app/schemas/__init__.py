import uuid
from datetime import datetime, date
from typing import Optional, List, Generic, TypeVar, Any
from pydantic import BaseModel, EmailStr, field_validator

T = TypeVar("T")

# ─── Standard Responses ──────────────────────────────
class APIResponse(BaseModel, Generic[T]):
    success: bool = True
    data: Optional[T] = None
    message: Optional[str] = None


class PageMeta(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class PagedAPIResponse(BaseModel, Generic[T]):
    success: bool = True
    data: List[T]
    meta: PageMeta


class ErrorResponse(BaseModel):
    success: bool = False
    error: dict


# ─── AUTH ────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    admin: "AdminOut"


class RefreshRequest(BaseModel):
    refresh_token: str


class AdminOut(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    is_active: bool
    last_login: Optional[datetime]

    class Config:
        from_attributes = True


# ─── ADMIN USER MANAGEMENT ───────────────────────────
class AdminCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: str = "content_admin"

    @field_validator("role")
    @classmethod
    def validate_role(cls, v):
        allowed = {"super_admin", "content_admin", "ad_manager"}
        if v not in allowed:
            raise ValueError(f"role must be one of {allowed}")
        return v


class AdminUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


# ─── SITE SETTINGS ───────────────────────────────────
class SiteSettingsOut(BaseModel):
    id: int
    site_name: str
    tagline: Optional[str]
    hero_description: Optional[str]
    contact_email: Optional[str]
    contact_phone: Optional[str]
    contact_address: Optional[str]
    stat_projects: int
    stat_events: int
    stat_members: int
    stat_patents: int
    vision_text: Optional[str]
    mission_text: Optional[str]
    sec_logo_url: Optional[str]
    dcw_logo_url: Optional[str]
    aicte_logo_url: Optional[str]
    primary_color: str
    updated_at: datetime

    class Config:
        from_attributes = True


class SiteSettingsUpdate(BaseModel):
    site_name: Optional[str] = None
    tagline: Optional[str] = None
    hero_description: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_address: Optional[str] = None
    stat_projects: Optional[int] = None
    stat_events: Optional[int] = None
    stat_members: Optional[int] = None
    stat_patents: Optional[int] = None
    vision_text: Optional[str] = None
    mission_text: Optional[str] = None
    sec_logo_url: Optional[str] = None
    dcw_logo_url: Optional[str] = None
    aicte_logo_url: Optional[str] = None
    primary_color: Optional[str] = None


# ─── SECTION CONFIG ──────────────────────────────────
class SectionOut(BaseModel):
    id: int
    section_key: str
    label: Optional[str]
    is_visible: bool
    display_order: int

    class Config:
        from_attributes = True


class SectionUpdateItem(BaseModel):
    section_key: str
    is_visible: Optional[bool] = None
    display_order: Optional[int] = None


class SectionsUpdate(BaseModel):
    sections: List[SectionUpdateItem]


# ─── EVENTS ──────────────────────────────────────────
class EventBase(BaseModel):
    title: str
    event_type: str  # attended | organised
    description: Optional[str] = None
    event_date: date
    venue: Optional[str] = None
    organizer: Optional[str] = None
    prize_won: Optional[str] = None
    participants: Optional[int] = None
    thumbnail_url: Optional[str] = None
    is_featured: bool = False
    is_visible: bool = True
    tags: Optional[List[str]] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = None
    event_type: Optional[str] = None
    description: Optional[str] = None
    event_date: Optional[date] = None
    venue: Optional[str] = None
    organizer: Optional[str] = None
    prize_won: Optional[str] = None
    participants: Optional[int] = None
    thumbnail_url: Optional[str] = None
    is_featured: Optional[bool] = None
    is_visible: Optional[bool] = None
    tags: Optional[List[str]] = None


class EventOut(EventBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── PROJECTS ────────────────────────────────────────
class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    department: Optional[str] = None
    team_members: Optional[List[str]] = None
    tech_stack: Optional[List[str]] = None
    category: Optional[str] = None
    status: str = "active"
    year: Optional[int] = None
    thumbnail_url: Optional[str] = None
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    is_featured: bool = False
    is_visible: bool = True
    display_order: int = 0


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    department: Optional[str] = None
    team_members: Optional[List[str]] = None
    tech_stack: Optional[List[str]] = None
    category: Optional[str] = None
    status: Optional[str] = None
    year: Optional[int] = None
    thumbnail_url: Optional[str] = None
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    is_featured: Optional[bool] = None
    is_visible: Optional[bool] = None
    display_order: Optional[int] = None


class ProjectOut(ProjectBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReorderItem(BaseModel):
    id: uuid.UUID
    display_order: int


class ReorderRequest(BaseModel):
    items: List[ReorderItem]


# ─── MEMBERS ─────────────────────────────────────────
class MemberBase(BaseModel):
    full_name: str
    role: str
    department: Optional[str] = None
    batch: Optional[str] = None
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    member_type: str = "student"
    is_active: bool = True
    is_visible: bool = True
    display_order: int = 0


class MemberCreate(MemberBase):
    pass


class MemberUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    batch: Optional[str] = None
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    member_type: Optional[str] = None
    is_active: Optional[bool] = None
    is_visible: Optional[bool] = None
    display_order: Optional[int] = None


class MemberOut(MemberBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── FACILITIES ──────────────────────────────────────
class FacilityBase(BaseModel):
    name: str
    description: Optional[str] = None
    icon_emoji: Optional[str] = None
    image_url: Optional[str] = None
    is_visible: bool = True
    display_order: int = 0


class FacilityCreate(FacilityBase):
    pass


class FacilityUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon_emoji: Optional[str] = None
    image_url: Optional[str] = None
    is_visible: Optional[bool] = None
    display_order: Optional[int] = None


class FacilityOut(FacilityBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── INNOVATIONS ─────────────────────────────────────
class InnovationCreate(BaseModel):
    submitter_name: str
    submitter_email: Optional[str] = None
    department: Optional[str] = None
    roll_number: Optional[str] = None
    idea_title: str
    idea_description: str
    problem_statement: Optional[str] = None
    solution_approach: Optional[str] = None
    attachment_url: Optional[str] = None


class InnovationStatusUpdate(BaseModel):
    status: str  # pending | reviewed | approved | rejected
    admin_notes: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        allowed = {"pending", "reviewed", "approved", "rejected"}
        if v not in allowed:
            raise ValueError(f"status must be one of {allowed}")
        return v


class InnovationOut(BaseModel):
    id: uuid.UUID
    submitter_name: str
    submitter_email: Optional[str]
    department: Optional[str]
    roll_number: Optional[str]
    idea_title: str
    idea_description: str
    problem_statement: Optional[str]
    solution_approach: Optional[str]
    attachment_url: Optional[str]
    status: str
    admin_notes: Optional[str]
    submitted_at: datetime
    reviewed_at: Optional[datetime]

    class Config:
        from_attributes = True


# ─── ADS ─────────────────────────────────────────────
class AdZoneOut(BaseModel):
    id: int
    zone_key: str
    label: Optional[str]
    dimensions: Optional[str]

    class Config:
        from_attributes = True


class AdBase(BaseModel):
    title: str
    zone_id: Optional[int] = None
    image_url: Optional[str] = None
    link_url: Optional[str] = None
    alt_text: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_active: bool = True
    display_order: int = 0


class AdCreate(AdBase):
    pass


class AdUpdate(BaseModel):
    title: Optional[str] = None
    zone_id: Optional[int] = None
    image_url: Optional[str] = None
    link_url: Optional[str] = None
    alt_text: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_active: Optional[bool] = None
    display_order: Optional[int] = None


class AdOut(AdBase):
    id: uuid.UUID
    impressions: int
    clicks: int
    zone: Optional[AdZoneOut]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── MEDIA ───────────────────────────────────────────
class MediaOut(BaseModel):
    id: uuid.UUID
    file_name: str
    original_name: Optional[str]
    file_type: Optional[str]
    mime_type: Optional[str]
    url: str
    thumbnail_url: Optional[str]
    file_size_kb: Optional[int]
    width: Optional[int]
    height: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── DASHBOARD STATS ─────────────────────────────────
class DashboardStats(BaseModel):
    total_events: int
    total_projects: int
    total_members: int
    total_facilities: int
    pending_innovations: int
    total_innovations: int
    active_ads: int
    counts: Optional[dict] = None
    ad_performance: Optional[dict] = {"impressions": 0, "clicks": 0}
    recent_activity: Optional[List[dict]] = []
    recent_innovations: Optional[List[dict]] = []


# ─── EVENT REGISTRATIONS ─────────────────────────────
class EventRegistrationCreate(BaseModel):
    event_id: Optional[uuid.UUID] = None
    attendee_name: str
    attendee_email: EmailStr
    attendee_phone: Optional[str] = None
    department: Optional[str] = None
    year_of_study: Optional[str] = None
    roll_number: Optional[str] = None
    prior_experience: Optional[str] = None


class EventRegistrationOut(BaseModel):
    id: uuid.UUID
    event_id: Optional[uuid.UUID]
    attendee_name: str
    attendee_email: str
    attendee_phone: Optional[str]
    department: Optional[str]
    year_of_study: Optional[str]
    roll_number: Optional[str]
    prior_experience: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
