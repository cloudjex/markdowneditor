import jwt
import pytest

import app
import config
from lib import errors
from lib.jwt_client import JwtClient

from .conftest import EMAIL, GROUP_ID, fa_client


def test_jwt_round_trip_and_expired_token(invalid_id_token):
    client = JwtClient()
    token = client.encode(EMAIL, GROUP_ID)
    assert client.verify_token(token).email == EMAIL
    with pytest.raises(jwt.ExpiredSignatureError):
        jwt.decode(
            invalid_id_token.removeprefix("Bearer "),
            config.JWT_KEY,
            algorithms=["HS256"],
            audience=config.APP_URL,
            issuer=config.APP_URL,
        )
    with pytest.raises(errors.UnauthorizedError):
        client.verify_token(invalid_id_token)


def test_testclient_and_lambda_handler():
    assert fa_client.get("/openapi.json").status_code == 200
    event = {
        "version": "2.0",
        "routeKey": "GET /openapi.json",
        "rawPath": "/openapi.json",
        "rawQueryString": "",
        "headers": {"host": "example.com"},
        "requestContext": {
            "http": {"method": "GET", "path": "/openapi.json", "sourceIp": "127.0.0.1"}
        },
        "isBase64Encoded": False,
    }
    assert app.handler(event, {})["statusCode"] == 200
