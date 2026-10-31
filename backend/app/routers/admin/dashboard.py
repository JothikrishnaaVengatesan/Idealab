from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin
from app.models import AdminUser, Event, Project, Member, Facility, Innovation, Ad, AuditLog
from app.schemas import DashboardStats, APIResponse

router = APIRouter()


@router.get("/stats", response_model=APIResponse[DashboardStats])
async def get_dashboard_stats(
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    async def count(model, *filters):
        q = select(func.count()).select_from(model)
        for f in filters:
            q = q.where(f)
        result = await db.execute(q)
        return result.scalar_one()

    total_events = await count(Event)
    total_projects = await count(Project)
    total_members = await count(Member, Member.is_active == True)
    total_facilities = await count(Facility)
    pending_innovations = await count(Innovation, Innovation.status == "pending")
    total_innovations = await count(Innovation)
    active_ads = await count(Ad, Ad.is_active == True)

    impr_result = await db.execute(select(func.coalesce(func.sum(Ad.impressions), 0), func.coalesce(func.sum(Ad.clicks), 0)))
    total_impr, total_clicks = impr_result.one()

    # recent innovations
    innov_result = await db.execute(select(Innovation).order_by(Innovation.submitted_at.desc()).limit(5))
    recent_innovations = [
        {"id": str(i.id), "idea_title": i.idea_title, "submitter_name": i.submitter_name, "status": i.status, "submitted_at": i.submitted_at.isoformat()}
        for i in innov_result.scalars().all()
    ]

    # recent activity (audit logs)
    audit_result = await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(6))
    recent_activity = [
        {"id": str(a.id), "action": a.action, "entity_type": a.entity_type, "created_at": a.created_at.isoformat()}
        for a in audit_result.scalars().all()
    ]

    stats = DashboardStats(
        total_events=total_events,
        total_projects=total_projects,
        total_members=total_members,
        total_facilities=total_facilities,
        pending_innovations=pending_innovations,
        total_innovations=total_innovations,
        active_ads=active_ads,
        counts={
            "events": total_events,
            "projects": total_projects,
            "members": total_members,
            "facilities": total_facilities,
            "pending_innovations": pending_innovations,
            "innovations": total_innovations,
            "active_ads": active_ads,
        },
        ad_performance={"impressions": int(total_impr), "clicks": int(total_clicks)},
        recent_activity=recent_activity,
        recent_innovations=recent_innovations,
    )
    return APIResponse(data=stats)
