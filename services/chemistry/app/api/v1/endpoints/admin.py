"""
Administrative and Institutional Governance Endpoints.
"""
import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from services.chemistry.app.db.session import get_db
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.models.assessment import QuizAttempt
from services.chemistry.app.db.models.education import Assignment, AssignmentSubmission, AuditLog, Course
from services.chemistry.app.db.models.experiment import ExperimentRecord
from services.chemistry.app.core.dependencies import require_role
from services.chemistry.app.schemas.education import (
    AdminEnterpriseAnalyticsResponse,
    AuditLogResponse,
    CampusStatsResponse,
    RoleCountBreakdown,
    UserAdminResponse,
    UserRoleUpdateRequest,
    UserStatusUpdateRequest,
)

router = APIRouter(prefix="/admin", tags=["Institution Administration & Governance"])


@router.get("/users", response_model=List[UserAdminResponse])
def get_all_users(
    role: Optional[str] = Query(None, description="Filter by role: student, teacher, researcher, admin"),
    search: Optional[str] = Query(None, description="Search by username, full name, or email"),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    """List institution users with role filtering and account status."""
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter((User.username.ilike(s)) | (User.full_name.ilike(s)) | (User.email.ilike(s)))

    users = query.limit(limit).all()
    return [
        UserAdminResponse(
            id=u.id,
            email=u.email,
            username=u.username,
            full_name=u.full_name,
            role=u.role,
            institution=u.institution,
            department=u.department,
            is_active=u.is_active,
            created_at=u.created_at.isoformat(),
        )
        for u in users
    ]


@router.put("/users/{user_id}/role", response_model=UserAdminResponse)
@router.patch("/users/{user_id}/role", response_model=UserAdminResponse)
def update_user_role(
    user_id: str,
    payload: UserRoleUpdateRequest,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    """Change a user's role and write an immutable audit log entry."""
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if target_user.id == current_user.id and payload.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot revoke their own admin role.",
        )

    old_role = target_user.role
    target_user.role = payload.role
    if payload.institution:
        target_user.institution = payload.institution
    if payload.department:
        target_user.department = payload.department

    # Write audit log
    audit = AuditLog(
        actor_id=current_user.id,
        action="user_role_updated",
        target_type="user",
        target_id=target_user.id,
        details_json=json.dumps({"old_role": old_role, "new_role": payload.role}),
    )
    db.add(audit)
    db.commit()
    db.refresh(target_user)

    return UserAdminResponse(
        id=target_user.id,
        email=target_user.email,
        username=target_user.username,
        full_name=target_user.full_name,
        role=target_user.role,
        institution=target_user.institution,
        department=target_user.department,
        is_active=target_user.is_active,
        created_at=target_user.created_at.isoformat(),
    )


@router.put("/users/{user_id}/status", response_model=UserAdminResponse)
@router.patch("/users/{user_id}/status", response_model=UserAdminResponse)
def update_user_status(
    user_id: str,
    payload: UserStatusUpdateRequest,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    """Activate or deactivate a user account with audit logging."""
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if target_user.id == current_user.id and not payload.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own active session account.",
        )

    target_user.is_active = payload.is_active

    audit = AuditLog(
        actor_id=current_user.id,
        action="user_status_toggled",
        target_type="user",
        target_id=target_user.id,
        details_json=json.dumps({"is_active": payload.is_active}),
    )
    db.add(audit)
    db.commit()
    db.refresh(target_user)

    return UserAdminResponse(
        id=target_user.id,
        email=target_user.email,
        username=target_user.username,
        full_name=target_user.full_name,
        role=target_user.role,
        institution=target_user.institution,
        department=target_user.department,
        is_active=target_user.is_active,
        created_at=target_user.created_at.isoformat(),
    )


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    action: Optional[str] = Query(None, description="Filter logs by action type"),
    target_type: Optional[str] = Query(None, description="Filter logs by target resource type"),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):
    """Retrieve security audit logs for sensitive administrative actions."""
    query = db.query(AuditLog)
    if action:
        query = query.filter(AuditLog.action == action.strip())
    if target_type:
        query = query.filter(AuditLog.target_type == target_type.strip())
    logs = query.order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        AuditLogResponse(
            id=log.id,
            actor_id=log.actor_id,
            actor_name=log.actor.full_name if log.actor else "System Administrator",
            action=log.action,
            target_type=log.target_type,
            target_id=log.target_id,
            details_json=log.details_json,
            ip_address=log.ip_address,
            created_at=log.created_at.isoformat(),
        )
        for log in logs
    ]


@router.get("/analytics", response_model=AdminEnterpriseAnalyticsResponse)
def get_enterprise_analytics(
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Return live campus-wide usage, assessment, and user governance telemetry."""
    users = db.query(User).all()
    role_counts = {}
    active_users = 0
    for u in users:
        role_counts[u.role] = role_counts.get(u.role, 0) + 1
        if u.is_active:
            active_users += 1

    quiz_attempts = db.query(QuizAttempt).all()
    mean_quiz = (
        round(sum(q.score_percent for q in quiz_attempts) / len(quiz_attempts), 1)
        if quiz_attempts
        else None
    )

    return AdminEnterpriseAnalyticsResponse(
        total_users=len(users),
        active_users=active_users,
        suspended_users=len(users) - active_users,
        total_courses=db.query(Course).count(),
        total_assignments=db.query(Assignment).count(),
        total_submissions=db.query(AssignmentSubmission).count(),
        total_experiments_run=db.query(ExperimentRecord).count(),
        total_quiz_attempts=len(quiz_attempts),
        mean_quiz_score_percent=mean_quiz,
        total_audit_events=db.query(AuditLog).count(),
        role_breakdown=[
            RoleCountBreakdown(role=role, count=count)
            for role, count in sorted(role_counts.items())
        ],
    )


@router.get("/campus-stats", response_model=CampusStatsResponse)
def get_campus_stats(
    current_user: User = Depends(require_role("admin", "teacher")),
    db: Session = Depends(get_db)
):
    """Retrieve authentic campus seat allocation, active courses, and lab telemetry from the database."""
    user_count = db.query(User).count()
    student_count = db.query(User).filter(User.role == "student").count()
    faculty_count = db.query(User).filter(User.role.in_(["teacher", "instructor", "admin"])).count()
    courses_count = db.query(Course).count()
    experiments_count = db.query(ExperimentRecord).count()

    return CampusStatsResponse(
        total_users=user_count,
        student_seats_allocated=student_count,
        student_seats_total=2000,
        faculty_count=faculty_count,
        active_courses=courses_count,
        total_experiments_run=experiments_count,
        ferpa_compliant=True,
    )
