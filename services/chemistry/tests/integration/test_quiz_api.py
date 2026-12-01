"""
Integration tests for Chemistry Quiz Assessment Submission, Domain Mastery, and Achievements API.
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


def _register_student(client: TestClient, username: str) -> str:
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"{username}@chemistry.edu",
            "username": username,
            "full_name": f"{username.title()} Learner",
            "password": "StrongPassword123!",
            "role": "student",
        },
    )
    assert resp.status_code == 201
    return resp.json()["access_token"]


def _perfect_answers(quiz_id: str) -> dict[str, str]:
    quiz = next(q for q in QUIZ_BANK if q.id == quiz_id)
    return {
        q.id: next(o.id for o in q.options if o.is_correct)
        for q in quiz.questions
    }


def test_list_and_fetch_quiz_endpoints(client: TestClient):
    list_res = client.get("/api/v1/education/quizzes")
    assert list_res.status_code == 200
    quizzes = list_res.json()
    assert len(quizzes) == 5

    detail_res = client.get("/api/v1/education/quizzes/quiz-sn2-mechanisms")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["total_points"] == 100
    assert len(detail["questions"]) == 6
    assert "is_correct" not in detail["questions"][0]["options"][0]

    missing_res = client.get("/api/v1/education/quizzes/unknown-quiz")
    assert missing_res.status_code == 404


def test_check_question_endpoint(client: TestClient):
    res = client.post(
        "/api/v1/education/quizzes/quiz-sn2-mechanisms/check",
        json={"question_id": "q-6", "selected_option_id": "opt-6-a"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["is_correct"] is True
    assert body["correct_option_id"] == "opt-6-a"

    bad_opt = client.post(
        "/api/v1/education/quizzes/quiz-sn2-mechanisms/check",
        json={"question_id": "q-6", "selected_option_id": "invalid-opt"},
    )
    assert bad_opt.status_code == 400


def test_submit_quizzes_updates_mastery_and_unlocks_badges(client: TestClient):
    token = _register_student(client, "curie_student")
    headers = {"Authorization": f"Bearer {token}"}

    # Baseline before any submissions
    baseline = client.get("/api/v1/education/student/mastery", headers=headers)
    assert baseline.status_code == 200
    base_data = baseline.json()
    assert base_data["total_attempts"] == 0
    assert base_data["overall_mastery_percent"] == 0.0
    assert len(base_data["domains"]) == 5

    # Submit first quiz with 100% under 5 minutes
    submit_1 = client.post(
        "/api/v1/education/quizzes/quiz-sn2-mechanisms/submit",
        headers=headers,
        json={"answers": _perfect_answers("quiz-sn2-mechanisms"), "time_spent_seconds": 180},
    )
    assert submit_1.status_code == 201
    attempt_1 = submit_1.json()
    assert attempt_1["earned_points"] == 100
    assert attempt_1["score_percent"] == 100.0
    assert attempt_1["grade_tier"] == "Tier A (Distinction)"
    unlocked_1 = {b["badge_code"] for b in attempt_1["newly_unlocked_badges"]}
    assert {"first-assessment", "honor-roll-score", "perfect-precision", "organic-strategist", "rapid-catalyst"} <= unlocked_1

    # Submit two more domains to verify polymath badge + multi-domain GPA calculation
    submit_2 = client.post(
        "/api/v1/education/quizzes/quiz-thermo-kinetics/submit",
        headers=headers,
        json={"answers": _perfect_answers("quiz-thermo-kinetics"), "time_spent_seconds": 210},
    )
    assert submit_2.status_code == 201

    submit_3 = client.post(
        "/api/v1/education/quizzes/quiz-spectroscopy-elucidation/submit",
        headers=headers,
        json={"answers": _perfect_answers("quiz-spectroscopy-elucidation"), "time_spent_seconds": 250},
    )
    assert submit_3.status_code == 201
    unlocked_3 = {b["badge_code"] for b in submit_3.json()["newly_unlocked_badges"]}
    assert "polymath-chemist" in unlocked_3
    assert "spectroscopy-sleuth" in unlocked_3
    # Previously unlocked badges must not re-fire
    assert "first-assessment" not in unlocked_3

    mastery_res = client.get("/api/v1/education/student/mastery", headers=headers)
    assert mastery_res.status_code == 200
    mastery_data = mastery_res.json()
    assert mastery_data["total_attempts"] == 3
    assert mastery_data["overall_mastery_percent"] == 100.0
    assert mastery_data["estimated_gpa"] == 4.0
    assert mastery_data["total_xp"] > 0
    assert len(mastery_data["recent_attempts"]) == 3

    badges_res = client.get("/api/v1/education/student/achievements", headers=headers)
    assert badges_res.status_code == 200
    badges = badges_res.json()
    assert len(badges) == 8
    unlocked_badges = {b["badge_code"] for b in badges if b["unlocked"]}
    assert "polymath-chemist" in unlocked_badges
    assert "thermo-architect" in unlocked_badges
