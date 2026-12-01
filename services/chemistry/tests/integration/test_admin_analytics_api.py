"""
Integration tests for Enterprise Institution Analytics and Filtered Audit Log Governance APIs.
"""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.testclient import TestClient

from services.chemistry.app.core.rate_limit import auth_rate_limiter
from services.chemistry.app.db.base import Base
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.session import get_db
from services.chemistry.app.server import create_app
from services.chemistry.app.services.quiz_service import QUIZ_BANK

test_engine = create_engine(
    "sqlite:///:memory:",
    echo=False,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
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


def _register_with_role(client: TestClient, username: str, role: str) -> tuple[str, str]:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"{username}@institution.edu",
            "username": username,
            "full_name": f"{username.title()} User",
            "password": "StrongPassword123!",
            "role": "student",
        },
    )
    assert res.status_code == 201
    uid = res.json()["user"]["id"]
    if role != "student":
        with TestingSessionLocal() as db:
            user = db.query(User).filter(User.id == uid).first()
            assert user is not None
            user.role = role
            db.commit()
    return res.json()["access_token"], uid


def test_enterprise_analytics_and_filtered_audit_logs(client: TestClient):
    admin_token, _ = _register_with_role(client, "dean_mendeleev", "admin")
    teacher_token, teacher_id = _register_with_role(client, "prof_lavoisier", "student")
    student_token, student_id = _register_with_role(client, "stu_boyle", "student")

    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    student_headers = {"Authorization": f"Bearer {student_token}"}

    # Non-admins must be blocked (403)
    assert client.get("/api/v1/admin/analytics", headers=student_headers).status_code == 403

    # Admin updates role and toggles user status to generate two distinct audit actions
    assert (
        client.patch(
            f"/api/v1/admin/users/{teacher_id}/role",
            headers=admin_headers,
            json={"role": "teacher", "department": "Analytical Chemistry"},
        ).status_code
        == 200
    )
    assert (
        client.patch(
            f"/api/v1/admin/users/{student_id}/status",
            headers=admin_headers,
            json={"is_active": False},
        ).status_code
        == 200
    )

    # Re-enable student so we can check counts cleanly
    assert (
        client.patch(
            f"/api/v1/admin/users/{student_id}/status",
            headers=admin_headers,
            json={"is_active": True},
        ).status_code
        == 200
    )

    # Student submits a quiz to contribute to enterprise analytics
    quiz = next(q for q in QUIZ_BANK if q.id == "quiz-acid-base-equilibria")
    answers = {q.id: next(o.id for o in q.options if o.is_correct) for q in quiz.questions}
    assert (
        client.post(
            "/api/v1/education/quizzes/quiz-acid-base-equilibria/submit",
            headers={"Authorization": f"Bearer {teacher_token}"},
            json={"answers": answers, "time_spent_seconds": 140},
        ).status_code
        == 201
    )

    # Enterprise analytics aggregates accurate totals
    analytics_res = client.get("/api/v1/admin/analytics", headers=admin_headers)
    assert analytics_res.status_code == 200
    data = analytics_res.json()
    assert data["total_users"] == 3
    assert data["active_users"] == 3
    assert data["suspended_users"] == 0
    assert data["total_quiz_attempts"] == 1
    assert data["mean_quiz_score_percent"] == 100.0
    assert data["total_audit_events"] == 3
    roles = {r["role"]: r["count"] for r in data["role_breakdown"]}
    assert roles == {"admin": 1, "student": 1, "teacher": 1}

    # Action filter returns only matching audit events
    role_logs = client.get("/api/v1/admin/audit-logs?action=user_role_updated", headers=admin_headers)
    assert role_logs.status_code == 200
    assert len(role_logs.json()) == 1
    assert role_logs.json()[0]["action"] == "user_role_updated"
