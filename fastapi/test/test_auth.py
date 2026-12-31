import time
from uuid import uuid4

import pytest

import config
from lib.bcrypt_client import BcryptClient
from models.user import User
from routers.auth import db_client

from .conftest import EMAIL, GROUP_ID, PASSWORD, fa_client


class TestSigninSuccess:
    def test_signin(self):
        res = fa_client.post(
            url="/api/signin",
            json={
                "email": EMAIL,
                "password": PASSWORD,
            },
        )
        assert res.status_code == 200
        body: dict = res.json()
        assert type(body["id_token"]) is str


class TestSigninFail:
    def test_with_incorrect_email_pw(self):
        res = fa_client.post(
            url="/api/signin",
            json={
                "email": "invalid@gmail.com",
                "password": "invalid",
            },
        )
        assert res.status_code == 401

    def test_with_incorrect_pw(self):
        res = fa_client.post(
            url="/api/signin",
            json={
                "email": EMAIL,
                "password": "invalid_password",
            },
        )
        assert res.status_code == 401

    def test_with_bad_request(self):
        res = fa_client.post(
            url="/api/signin",
            json={},
        )
        assert res.status_code == 422


class TestSigninLock:
    @pytest.fixture
    def lock_user(self):
        # a throwaway account, so that the shared test account is never locked.
        user = User(
            email=f"lock-{uuid4()}@cloudjex.com",
            password=BcryptClient().hash(PASSWORD),
            groups=[],
            options={
                "enabled": True,
                "otp": "",
                "auth_failures": 0,
                "locked_until": 0,
            },
        )
        db_client.put_user(user)
        yield user
        db_client.delete_user(user)

    def signin(self, email: str, password: str) -> int:
        res = fa_client.post(
            url="/api/signin",
            json={"email": email, "password": password},
        )
        return res.status_code

    def test_lock_after_consecutive_failures(self, lock_user):
        for _ in range(config.AUTH_MAX_FAILURES - 1):
            assert self.signin(lock_user.email, "invalid_password") == 401
        assert self.signin(lock_user.email, "invalid_password") == 423

        # even the correct password is rejected while locked.
        assert self.signin(lock_user.email, PASSWORD) == 423

    def test_success_resets_failures(self, lock_user):
        for _ in range(config.AUTH_MAX_FAILURES - 1):
            assert self.signin(lock_user.email, "invalid_password") == 401
        assert self.signin(lock_user.email, PASSWORD) == 200
        assert db_client.get_user(lock_user.email).options.auth_failures == 0
        assert self.signin(lock_user.email, "invalid_password") == 401

    def test_expired_lock(self, lock_user):
        db_client.put_signin_state(lock_user.email, 0, int(time.time()) - 1)

        assert self.signin(lock_user.email, "invalid_password") == 401
        assert self.signin(lock_user.email, PASSWORD) == 200

    def test_attempts_over_limit_skip_password_check(self, lock_user):
        # parallel requests can use up the attempts before the lock is written.
        db_client.put_signin_state(lock_user.email, config.AUTH_MAX_FAILURES, 0)

        assert self.signin(lock_user.email, PASSWORD) == 423
        assert db_client.get_user(lock_user.email).options.locked_until > time.time()


class TestSigninGroupSuccess:
    def test_signin_group_with_user_token(self, user_token):
        res = fa_client.post(
            url="/api/signin/group",
            headers={"Authorization": user_token},
            json={
                "group_id": GROUP_ID,
            },
        )
        assert res.status_code == 200
        body: dict = res.json()
        assert type(body["id_token"]) is str

    def test_signin_group_with_group_token(self, id_token):
        res = fa_client.post(
            url="/api/signin/group",
            headers={"Authorization": id_token},
            json={
                "group_id": GROUP_ID,
            },
        )
        assert res.status_code == 200
        body: dict = res.json()
        assert type(body["id_token"]) is str


class TestSigninGroupFail:
    def test_with_invalid_token(self, invalid_id_token):
        res = fa_client.post(
            url="/api/signin/group",
            headers={"Authorization": invalid_id_token},
            json={
                "group_id": GROUP_ID,
            },
        )
        assert res.status_code == 401

    def test_with_bad_request(self, user_token):
        res = fa_client.post(
            url="/api/signin/group",
            headers={"Authorization": user_token},
            json={},
        )
        assert res.status_code == 422


class TestSignupSuccess:
    def test_signup(self, monkeypatch):
        monkeypatch.setattr(
            "routers.auth.SmtpClient.send", lambda *args, **kwargs: None
        )
        email = f"signup-{uuid4()}@cloudjex.com"

        res = fa_client.post(
            url="/api/signup",
            json={"email": email, "password": "password123"},
        )
        user = db_client.get_user(email)
        db_client.delete_user(user)

        assert res.status_code == 200
        assert user.options.auth_failures == 0
        assert user.options.locked_until == 0


class TestSignupFail:
    def test_with_existing_email(self):
        res = fa_client.post(
            url="/api/signup",
            json={
                "email": EMAIL,
                "password": PASSWORD,
            },
        )
        assert res.status_code == 409

    def test_with_bad_request(self):
        res = fa_client.post(
            url="/api/signup",
            json={},
        )
        assert res.status_code == 422

    def test_with_invalid_pw(self):
        res = fa_client.post(
            url="/api/signup",
            json={
                "email": EMAIL,
                "password": "123",
            },
        )
        assert res.status_code == 422


class TestSignupVerify:
    @pytest.fixture
    def unverified_user(self, monkeypatch):
        monkeypatch.setattr(
            "routers.auth.SmtpClient.send", lambda *args, **kwargs: None
        )
        email = f"verify-{uuid4()}@cloudjex.com"
        res = fa_client.post(
            url="/api/signup",
            json={"email": email, "password": "password123"},
        )
        assert res.status_code == 200
        user = db_client.get_user(email)
        yield user
        db_client.delete_user(user)

    def verify(self, email: str, otp: str) -> int:
        res = fa_client.post(
            url="/api/signup/verify",
            json={"email": email, "otp": otp},
        )
        return res.status_code

    def test_fifth_failure_invalidates_otp(self, unverified_user):
        wrong_otp = "000000" if unverified_user.options.otp != "000000" else "000001"

        for _ in range(config.AUTH_MAX_FAILURES - 1):
            assert self.verify(unverified_user.email, wrong_otp) == 401

        assert self.verify(unverified_user.email, wrong_otp) == 403
        user = db_client.get_user(unverified_user.email)
        assert user.options.auth_failures == config.AUTH_MAX_FAILURES
        assert user.options.otp == ""
        assert self.verify(unverified_user.email, unverified_user.options.otp) == 403

    def test_success_invalidates_otp(self, unverified_user):
        wrong_otp = "000000" if unverified_user.options.otp != "000000" else "000001"
        assert self.verify(unverified_user.email, wrong_otp) == 401
        assert self.verify(unverified_user.email, unverified_user.options.otp) == 200
        assert db_client.get_user(unverified_user.email).options.auth_failures == 0
        assert self.verify(unverified_user.email, unverified_user.options.otp) == 401

    def test_resignup_resets_failures(self, unverified_user, monkeypatch):
        wrong_otp = "000000" if unverified_user.options.otp != "000000" else "000001"
        assert self.verify(unverified_user.email, wrong_otp) == 401

        monkeypatch.setattr(
            "routers.auth.SmtpClient.send", lambda *args, **kwargs: None
        )
        res = fa_client.post(
            url="/api/signup",
            json={"email": unverified_user.email, "password": "password123"},
        )
        assert res.status_code == 200

        user = db_client.get_user(unverified_user.email)
        assert user.options.auth_failures == 0
        assert self.verify(user.email, user.options.otp) == 200

    def test_signin_and_signup_failures_share_counter(self, unverified_user):
        wrong_otp = "000000" if unverified_user.options.otp != "000000" else "000001"
        assert self.verify(unverified_user.email, wrong_otp) == 401

        res = fa_client.post(
            url="/api/signin",
            json={"email": unverified_user.email, "password": "wrong_password"},
        )
        assert res.status_code == 401
        assert db_client.get_user(unverified_user.email).options.auth_failures == 2


class TestSignoutSuccess:
    def test_signout(self, id_token):
        res = fa_client.post(
            url="/api/signout",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["result"] == "success"


class TestSignoutFail:
    def test_with_invalid_token(self, invalid_id_token):
        res = fa_client.post(
            url="/api/signout",
            headers={"Authorization": invalid_id_token},
        )
        assert res.status_code == 401
