import asyncio
import os
import secrets
import time

import jwt
import pytest
from botocore.client import BaseClient

from .dynamodb_pacing import DynamoDBWritePacer, pace_dynamodb_writes

# Routers create clients at import time; preserve any explicitly configured retry settings.
# AWS_MAX_ATTEMPTS includes the initial request.
os.environ.setdefault("AWS_RETRY_MODE", "standard")
os.environ.setdefault("AWS_MAX_ATTEMPTS", "8")
os.environ["JWT_KEY"] = secrets.token_hex(32)

event_loop = asyncio.new_event_loop()
asyncio.set_event_loop(event_loop)

import app
import config
from fastapi.testclient import TestClient
from lib.jwt_client import JwtClient

# Test Accounts
EMAIL = "test@cloudjex.com"
PASSWORD = "test"
GROUP_ID = "4a27653e-9cae-4aab-8f7f-5b5676f84891"

fa_client = TestClient(app.app)


def pytest_unconfigure():
    event_loop.close()
    asyncio.set_event_loop(None)


@pytest.fixture(scope="session", autouse=True)
def pace_dynamodb_writes_for_tests():
    # Patch all existing and future botocore clients only for this test session.
    with pytest.MonkeyPatch.context() as monkeypatch:
        # Patch the _make_api_call method of all botocore clients to pace DynamoDB writes.
        monkeypatch.setattr(
            BaseClient,
            "_make_api_call",
            pace_dynamodb_writes(BaseClient._make_api_call, DynamoDBWritePacer()),
        )
        yield


@pytest.fixture(scope="session")
def root_node_id(id_token):
    res = fa_client.get(
        url="/api/tree",
        headers={"Authorization": id_token},
    )
    assert res.status_code == 200
    body: dict = res.json()
    return body["node_id"]


@pytest.fixture(scope="session")
def id_token():
    return f"Bearer {JwtClient().encode(EMAIL, GROUP_ID)}"


@pytest.fixture(scope="session")
def user_token():
    return f"Bearer {JwtClient().encode(EMAIL)}"


@pytest.fixture(scope="session")
def invalid_id_token():
    # expired token
    token = jwt.encode(
        {
            "email": EMAIL,
            "group_id": GROUP_ID,
            "iss": config.APP_URL,
            "aud": config.APP_URL,
            "exp": int(time.time()) - 1,
        },
        config.JWT_KEY,
        algorithm="HS256",
    )
    return "Bearer " + token
