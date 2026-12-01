"""
Integration tests for Teacher Cohort Roster, Analytics Aggregations, and CSV Gradebook Export.
"""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.testclient import TestClient

from services.chemistry.app.core.rate_limit import auth_rate_limiter
from services.chemistry.app.db.base import Base
from services.chemistry.app.db.models.education import CourseEnrollment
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


def _create_user_token(client: TestClient, username: str, role: str, full_name: str) -> tuple[str, str]:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"{username}@university.edu",
            "username": username,
            "full_name": full_name,
            "password": "StrongPassword123!",
            "role": "student",
        },
    )
    assert reg.status_code == 201
    user_id = reg.json()["user"]["id"]
    if role != "student":
        with TestingSessionLocal() as db:
            user = db.query(User).filter(User.id == user_id).first()
            assert user is not None
            user.role = role
            db.commit()
    return reg.json()["access_token"], user_id


def test_teacher_analytics_endpoints_enforce_rbac_and_compute_cohort_metrics(client: TestClient):
    teacher_token, _ = _create_user_token(client, "prof_pauling", "teacher", "Linus Pauling")
    student_token, student_id = _create_user_token(client, "student_franklin", "student", "=Rosalind Franklin")

    t_headers = {"Authorization": f"Bearer {teacher_token}"}
    s_headers = {"Authorization": f"Bearer {student_token}"}

    # Student must be forbidden from teacher analytics endpoints
    assert client.get("/api/v1/education/teacher/students", headers=s_headers).status_code == 403
    assert client.get("/api/v1/education/teacher/analytics", headers=s_headers).status_code == 403
    assert client.get("/api/v1/education/teacher/gradebook/export", headers=s_headers).status_code == 403

    # Instructor creates course and assignment
    course_res = client.post(
        "/api/v1/education/teacher/courses",
        headers=t_headers,
        json={"code": "CHEM-410", "title": "Structural Physical Chemistry", "term": "Fall 2026"},
    )
    assert course_res.status_code == 201
    course_id = course_res.json()["id"]

    asg_res = client.post(
        "/api/v1/education/teacher/assignments",
        headers=t_headers,
        json={
            "course_id": course_id,
            "title": "X-Ray Diffraction Lab",
            "experiment_type": "spectroscopy",
            "max_points": 100,
        },
    )
    assert asg_res.status_code == 201
    assignment_id = asg_res.json()["id"]

    # Enroll student into instructor course
    with TestingSessionLocal() as db:
        db.add(
            CourseEnrollment(
                course_id=course_id,
                student_id=student_id,
                status="enrolled",
                progress_percent=65.0,
                grade_letter="C+",
            )
        )
        db.commit()

    # Student submits assignment and a quiz
    sub_res = client.post(
        f"/api/v1/education/student/assignments/{assignment_id}/submit",
        headers=s_headers,
        json={"assignment_id": assignment_id, "submission_data_json": '{"peak": 1.54}'},
    )
    assert sub_res.status_code == 200
    sub_id = sub_res.json()["id"]

    grade_res = client.post(
        f"/api/v1/education/teacher/submissions/{sub_id}/grade",
        headers=t_headers,
        json={"score": 88, "teacher_feedback": "Clear Bragg peak derivation", "status": "graded"},
    )
    assert grade_res.status_code == 200

    # Student completes 100% quiz in Organic Mechanisms
    quiz = next(q for q in QUIZ_BANK if q.id == "quiz-sn2-mechanisms")
    answers = {q.id: next(o.id for o in q.options if o.is_correct) for q in quiz.questions}
    assert (
        client.post(
            "/api/v1/education/quizzes/quiz-sn2-mechanisms/submit",
            headers=s_headers,
            json={"answers": answers, "time_spent_seconds": 120},
        ).status_code
        == 201
    )

    # Roster reflects live enrollment, intervention alert (progress 65 < 70), submission count, and quiz average
    roster_res = client.get(f"/api/v1/education/teacher/students?course_id={course_id}", headers=t_headers)
    assert roster_res.status_code == 200
    roster = roster_res.json()
    assert len(roster) == 1
    assert roster[0]["average_quiz_score"] == 100.0
    assert roster[0]["submissions_count"] == 1
    assert roster[0]["intervention_needed"] is True

    # Analytics overview reflects real submission mean (88.0%) and quiz pass rate (100.0%)
    analytics_res = client.get("/api/v1/education/teacher/analytics", headers=t_headers)
    assert analytics_res.status_code == 200
    analytics = analytics_res.json()
    assert analytics["total_courses"] >= 1
    assert analytics["total_enrolled_students"] == 1
    assert analytics["mean_submission_score"] == 88.0
    assert analytics["mean_quiz_score"] == 100.0
    assert analytics["quiz_pass_rate"] == 100.0
    assert any(d["domain"] == "Organic Reaction Mechanisms" for d in analytics["domain_breakdown"])

    # CSV export protects leading '=' against spreadsheet formula injection
    csv_res = client.get(f"/api/v1/education/teacher/gradebook/export?course_id={course_id}", headers=t_headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "'=Rosalind Franklin" in csv_res.text
    assert "CHEM-410" in csv_res.text
