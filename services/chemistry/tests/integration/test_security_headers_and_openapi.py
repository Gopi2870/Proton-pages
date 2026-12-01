"""
Integration tests for OpenAPI Schema Integrity, Security Headers, and Mandatory RBAC Boundaries.
"""
from starlette.testclient import TestClient
from services.chemistry.app.server import create_app

app = create_app()
client = TestClient(app)


def test_security_headers_present_on_api_responses():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert "camera=()" in (res.headers.get("permissions-policy") or "")
    assert res.headers.get("x-request-id")


def test_openapi_schema_loads_cleanly_with_all_domain_routes():
    res = client.get("/openapi.json")
    assert res.status_code == 200
    spec = res.json()
    paths = spec.get("paths", {})
    assert len(paths) >= 75
    expected_prefixes = (
        "/api/v1/chemistry/safety/",
        "/api/v1/chemistry/organometallic/",
        "/api/v1/chemistry/solid-state/",
        "/api/v1/chemistry/bioinorganic/",
        "/api/v1/chemistry/pericyclic/",
        "/api/v1/chemistry/elucidation/",
        "/api/v1/education/quizzes",
        "/api/v1/education/student/study-plan",
        "/api/v1/admin/analytics",
    )
    for prefix in expected_prefixes:
        assert any(p.startswith(prefix) for p in paths), f"Missing expected route prefix {prefix}"


def test_privileged_endpoints_reject_unauthenticated_requests():
    unauth_admin_paths = [
        ("GET", "/api/v1/admin/users"),
        ("GET", "/api/v1/admin/audit-logs"),
        ("GET", "/api/v1/admin/campus-stats"),
        ("GET", "/api/v1/admin/analytics"),
    ]
    for method, path in unauth_admin_paths:
        res = client.request(method, path)
        assert res.status_code in (401, 403), f"{path} returned {res.status_code} unauthenticated"

    unauth_teacher_paths = [
        ("GET", "/api/v1/education/teacher/courses"),
        ("GET", "/api/v1/education/teacher/submissions"),
        ("GET", "/api/v1/education/teacher/students"),
        ("GET", "/api/v1/education/teacher/analytics"),
        ("GET", "/api/v1/education/teacher/gradebook/export"),
    ]
    for method, path in unauth_teacher_paths:
        res = client.request(method, path)
        assert res.status_code in (401, 403), f"{path} returned {res.status_code} unauthenticated"
