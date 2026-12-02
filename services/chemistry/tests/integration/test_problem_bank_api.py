"""
Integration Tests for Multi-Domain Chemistry Problem Bank API.
"""
from fastapi.testclient import TestClient

from services.chemistry.app.server import create_app

client = TestClient(create_app())


def test_problem_bank_endpoints():
    r_list = client.get("/api/v1/chemistry/problem-bank/problems?domain=kinetics")
    assert r_list.status_code == 200
    assert len(r_list.json()["problems"]) >= 2

    r_grade = client.post(
        "/api/v1/chemistry/problem-bank/grade",
        json={"problem_id": "spec-01", "submitted_answer": 17000.0},
    )
    assert r_grade.status_code == 200
    assert r_grade.json()["correct"] is True
