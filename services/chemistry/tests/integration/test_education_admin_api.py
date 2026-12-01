"""
Integration tests for Education Platform, Administration Endpoints, and Auth/RBAC Security.
"""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.testclient import TestClient

from services.chemistry.app.core.rate_limit import SlidingWindowRateLimiter, auth_rate_limiter
from services.chemistry.app.db.base import Base
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.session import get_db
from services.chemistry.app.server import create_app

# Use in-memory SQLite for isolated integration testing
test_engine = create_engine(
    "sqlite:///:memory:",
    echo=False,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture
def app_instance():
    return create_app()


@pytest.fixture(autouse=True)
def setup_test_db(app_instance):
    Base.metadata.create_all(bind=test_engine)
    auth_rate_limiter.reset()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app_instance.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=test_engine)
    app_instance.dependency_overrides.clear()
    auth_rate_limiter.reset()


@pytest.fixture
def client(app_instance):
    return TestClient(app_instance)


def get_auth_token(client: TestClient, role: str, username: str) -> str:
    """Register a user and promote privileged roles directly in test DB when needed."""
    payload = {
        "email": f"{username}@university.edu",
        "username": username,
        "full_name": f"{username.capitalize()} User",
        "password": "SecurePassword123!",
        "role": "student" if role not in ("student", "researcher") else role,
        "institution": "University of Chemistry",
        "department": "Chemistry Dept",
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201, res.text

    if role not in ("student", "researcher"):
        db = TestingSessionLocal()
        try:
            user = db.query(User).filter(User.username == username.lower()).first()
            assert user is not None
            user.role = role
            db.commit()
        finally:
            db.close()

    return res.json()["access_token"]


def test_self_registration_blocks_privilege_escalation(client):
    """Self-registration must reject 'admin' and 'teacher' role elevation attempts."""
    for privileged_role in ("admin", "teacher", "instructor", "superadmin"):
        res = client.post(
            "/api/v1/auth/register",
            json={
                "email": f"attacker_{privileged_role}@evil.org",
                "username": f"attacker_{privileged_role}",
                "full_name": "Attacker",
                "password": "StrongPassword123!",
                "role": privileged_role,
            },
        )
        assert res.status_code == 403


def test_student_courses_and_assignments(client):
    """Verify student enrolled courses and assignments retrieval."""
    res_courses = client.get("/api/v1/education/student/courses")
    assert res_courses.status_code == 200
    assert res_courses.headers.get("X-Content-Type-Options") == "nosniff"
    assert res_courses.headers.get("X-Frame-Options") == "DENY"

    courses = res_courses.json()
    assert len(courses) >= 1
    assert "course_code" in courses[0]
    assert "progress_percent" in courses[0]

    res_asgn = client.get("/api/v1/education/student/assignments")
    assert res_asgn.status_code == 200
    assignments = res_asgn.json()
    assert len(assignments) >= 1
    assert "experiment_type" in assignments[0]


def test_student_submit_and_teacher_grade(client):
    """Verify student submission, RBAC protection, instructor isolation, and grading lifecycle."""
    teacher_token = get_auth_token(client, "teacher", "prof_feynman")
    other_teacher_token = get_auth_token(client, "teacher", "prof_curie")
    student_token = get_auth_token(client, "student", "student_bohr")
    teacher_headers = {"Authorization": f"Bearer {teacher_token}"}
    other_teacher_headers = {"Authorization": f"Bearer {other_teacher_token}"}
    student_headers = {"Authorization": f"Bearer {student_token}"}

    res_asgn = client.get("/api/v1/education/student/assignments")
    asgn_id = res_asgn.json()[0]["id"]

    # Student submits assignment
    submit_payload = {
        "assignment_id": asgn_id,
        "submission_data_json": '{"measured_ph": 7.02, "delta_t": 5.4, "notes": "Completed run."}',
    }
    res_submit = client.post(f"/api/v1/education/student/assignments/{asgn_id}/submit", json=submit_payload)
    assert res_submit.status_code == 200
    sub_data = res_submit.json()
    assert sub_data["status"] == "submitted"
    submission_id = sub_data["id"]

    # Unauthenticated caller receives 401 Unauthorized on teacher endpoints
    res_unauth = client.get(f"/api/v1/education/teacher/assignments/{asgn_id}/submissions")
    assert res_unauth.status_code == 401

    # Authenticated student receives 403 Forbidden on teacher endpoints
    res_student_forbidden = client.get(
        f"/api/v1/education/teacher/assignments/{asgn_id}/submissions",
        headers=student_headers,
    )
    assert res_student_forbidden.status_code == 403

    # Authorized educator views submissions (both assignment-scoped and flat endpoint)
    res_list = client.get(f"/api/v1/education/teacher/assignments/{asgn_id}/submissions", headers=teacher_headers)
    assert res_list.status_code == 200
    subs = res_list.json()
    assert any(s["id"] == submission_id for s in subs)

    res_flat = client.get("/api/v1/education/teacher/submissions", headers=teacher_headers)
    assert res_flat.status_code == 200
    assert any(s["id"] == submission_id for s in res_flat.json())

    # Score exceeding max_points is rejected
    over_grade = client.post(
        f"/api/v1/education/teacher/submissions/{submission_id}/grade",
        json={"score": 150.0, "teacher_feedback": "Over max", "status": "graded"},
        headers=teacher_headers,
    )
    assert over_grade.status_code == 422

    # Teacher grades submission
    grade_payload = {
        "score": 96.5,
        "teacher_feedback": "Excellent stoichiometric accuracy and error analysis.",
        "status": "graded",
    }
    res_grade = client.post(
        f"/api/v1/education/teacher/submissions/{submission_id}/grade",
        json=grade_payload,
        headers=teacher_headers,
    )
    assert res_grade.status_code == 200
    graded_data = res_grade.json()
    assert graded_data["score"] == 96.5
    assert graded_data["status"] == "graded"

    # Course isolation: Teacher A creates a private course + assignment; Teacher B cannot manage it
    crs_res = client.post(
        "/api/v1/education/teacher/courses",
        json={"code": "CHEM-499", "title": "Quantum Catalysis Seminar", "term": "Fall 2026"},
        headers=teacher_headers,
    )
    assert crs_res.status_code == 201
    private_course_id = crs_res.json()["id"]

    other_create_asgn = client.post(
        "/api/v1/education/teacher/assignments",
        json={
            "course_id": private_course_id,
            "title": "Unauthorized Assignment",
            "experiment_type": "titration",
            "max_points": 100.0,
        },
        headers=other_teacher_headers,
    )
    assert other_create_asgn.status_code == 403


def test_admin_governance_and_audit_logs(client):
    """Verify administrator RBAC checks, user administration, role updates, and audit logging."""
    admin_token = get_auth_token(client, "admin", "dean_mendeleev")
    student_token = get_auth_token(client, "student", "student_alchemist")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    student_headers = {"Authorization": f"Bearer {student_token}"}

    # Unauthenticated caller gets 401; student caller gets 403
    assert client.get("/api/v1/admin/users").status_code == 401
    assert client.get("/api/v1/admin/users", headers=student_headers).status_code == 403

    # Role substring bypass guard: "nonadmin" must NOT pass admin RBAC
    fake_admin_token = get_auth_token(client, "student", "fake_admin_user")
    db = TestingSessionLocal()
    try:
        u = db.query(User).filter(User.username == "fake_admin_user").first()
        u.role = "nonadmin"
        db.commit()
    finally:
        db.close()
    assert client.get("/api/v1/admin/users", headers={"Authorization": f"Bearer {fake_admin_token}"}).status_code == 403

    # Admin lists users
    res_users = client.get("/api/v1/admin/users", headers=admin_headers)
    assert res_users.status_code == 200
    users = res_users.json()
    assert len(users) >= 2
    target_user = next(u for u in users if u["username"] == "student_alchemist")

    # Admin updates user role via PATCH (matching frontend client)
    role_payload = {
        "role": "researcher",
        "institution": "Caltech Chemistry Dept",
        "department": "Inorganic Catalysis",
    }
    res_role = client.patch(f"/api/v1/admin/users/{target_user['id']}/role", json=role_payload, headers=admin_headers)
    assert res_role.status_code == 200
    assert res_role.json()["role"] == "researcher"

    # Audit log entry verified
    res_audit = client.get("/api/v1/admin/audit-logs", headers=admin_headers)
    assert res_audit.status_code == 200
    logs = res_audit.json()
    assert any(l["action"] == "user_role_updated" and l["target_id"] == target_user["id"] for l in logs)

    # Authentic campus stats verified against real DB counts
    res_stats = client.get("/api/v1/admin/campus-stats", headers=admin_headers)
    assert res_stats.status_code == 200
    stats = res_stats.json()
    assert stats["total_users"] == len(users)
    assert stats["ferpa_compliant"] is True


def test_auth_sliding_window_rate_limiter():
    """Verify sliding-window rate limiter blocks excessive requests with HTTP 429."""
    from fastapi import HTTPException

    limiter = SlidingWindowRateLimiter(max_requests=3, window_seconds=60)
    limiter.check("127.0.0.1:/login")
    limiter.check("127.0.0.1:/login")
    limiter.check("127.0.0.1:/login")

    with pytest.raises(HTTPException) as exc_info:
        limiter.check("127.0.0.1:/login")
    assert exc_info.value.status_code == 429
    assert "Retry-After" in (exc_info.value.headers or {})
