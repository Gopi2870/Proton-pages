from fastapi.testclient import TestClient
from app.server import create_app

client = TestClient(create_app())


def test_npsh_api():
    resp = client.post("/api/v1/chemistry/npsh/simulate", json={"npsh_required_m": 4.0})
    assert resp.status_code == 200
    data = resp.json()
    assert "npsh_available_m" in data
    assert "is_cavitating" in data
