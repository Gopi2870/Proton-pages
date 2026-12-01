"""
Integration tests for Student Study Planner Tasks CRUD and SM-2 Flashcard Review API.
"""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.testclient import TestClient

from services.chemistry.app.core.rate_limit import auth_rate_limiter
from services.chemistry.app.db.base import Base
from services.chemistry.app.db.session import get_db
from services.chemistry.app.server import create_app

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


def _register_user(client: TestClient, username: str) -> str:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"{username}@chemistry.edu",
            "username": username,
            "full_name": f"{username.title()} Student",
            "password": "StrongPassword123!",
            "role": "student",
        },
    )
    assert res.status_code == 201
    return res.json()["access_token"]


def test_study_plan_task_crud_and_ownership_isolation(client: TestClient):
    token_a = _register_user(client, "faraday_a")
    token_b = _register_user(client, "bohr_b")
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Initial GET seeds default tasks cleanly
    overview = client.get("/api/v1/education/student/study-plan", headers=headers_a)
    assert overview.status_code == 200
    data = overview.json()
    assert data["total_tasks_count"] == 3
    assert data["due_flashcards_count"] == 10

    # Create custom study block
    created = client.post(
        "/api/v1/education/student/study-plan/tasks",
        headers=headers_a,
        json={
            "course_code": "CHEM 351",
            "topic": "Review Octahedral d-Orbital Splitting & Tanabe-Sugano Diagrams",
            "time_window": "19:00 - 20:00",
            "duration_minutes": 60,
            "priority": "High",
        },
    )
    assert created.status_code == 201
    task_id = created.json()["id"]
    assert created.json()["completed"] is False

    # User B cannot update or delete User A's task
    cross_patch = client.patch(
        f"/api/v1/education/student/study-plan/tasks/{task_id}",
        headers=headers_b,
        json={"completed": True},
    )
    assert cross_patch.status_code == 404

    cross_delete = client.delete(
        f"/api/v1/education/student/study-plan/tasks/{task_id}",
        headers=headers_b,
    )
    assert cross_delete.status_code == 404

    # User A toggles completion
    toggled = client.patch(
        f"/api/v1/education/student/study-plan/tasks/{task_id}",
        headers=headers_a,
        json={"completed": True},
    )
    assert toggled.status_code == 200
    assert toggled.json()["completed"] is True

    # Overview reflects completed count and minutes
    after = client.get("/api/v1/education/student/study-plan", headers=headers_a).json()
    assert after["total_tasks_count"] == 4
    assert after["completed_tasks_count"] == 1
    assert after["completed_minutes"] == 60

    # Delete task
    deleted = client.delete(f"/api/v1/education/student/study-plan/tasks/{task_id}", headers=headers_a)
    assert deleted.status_code == 204


def test_sm2_flashcard_review_scheduling(client: TestClient):
    token = _register_user(client, "mendel_cards")
    headers = {"Authorization": f"Bearer {token}"}

    first_review = client.post(
        "/api/v1/education/student/flashcards/fc-sn2-rate/review",
        headers=headers,
        json={"quality": 5},
    )
    assert first_review.status_code == 200
    rev_1 = first_review.json()
    assert rev_1["repetitions"] == 1
    assert rev_1["interval_days"] == 1
    assert rev_1["easiness_factor"] == 2.6

    second_review = client.post(
        "/api/v1/education/student/flashcards/fc-sn2-rate/review",
        headers=headers,
        json={"quality": 4},
    )
    assert second_review.status_code == 200
    rev_2 = second_review.json()
    assert rev_2["repetitions"] == 2
    assert rev_2["interval_days"] == 6

    overview = client.get("/api/v1/education/student/study-plan", headers=headers).json()
    # Reviewed card is scheduled 6 days in future -> no longer immediately due
    assert overview["due_flashcards_count"] == 9
    card = next(c for c in overview["flashcards"] if c["card_id"] == "fc-sn2-rate")
    assert card["is_due"] is False
    assert card["interval_days"] == 6

    missing_card = client.post(
        "/api/v1/education/student/flashcards/nonexistent-card/review",
        headers=headers,
        json={"quality": 5},
    )
    assert missing_card.status_code == 404
