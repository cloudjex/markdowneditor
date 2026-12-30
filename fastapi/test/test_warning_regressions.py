from fastapi.testclient import TestClient

import app


def test_starlette_testclient_works_without_httpx_deprecation_warning():
    client = TestClient(app.app)
    assert client.get("/openapi.json").status_code == 200
