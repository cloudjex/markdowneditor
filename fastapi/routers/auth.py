import secrets
import time

import config
from fastapi import APIRouter, Depends
from lib import errors
from lib.bcrypt_client import BcryptClient
from lib.dynamodb_client import DynamoDBClient
from lib.jwt_client import JwtClient
from lib.smtp_client import SmtpClient
from models import req
from models.jwt import IdToken, JwtClaim
from models.result import Result
from models.user import User

router = APIRouter()
db_client = DynamoDBClient()


@router.post(
    path="/signin",
    summary="Sign in",
    response_model=IdToken,
    responses={
        401: config.RES_401,
        403: config.RES_403,
        422: config.RES_422,
        423: config.RES_423,
    },
)
async def func(
    req: req.SignIn,
):
    user = db_client.get_user(email=req.email)
    if not user:
        raise errors.UnauthorizedError

    # count before checking the password so parallel requests cannot exceed the limit.
    attempts = db_client.countup_signin_attempt(req.email)
    if attempts is None:
        raise errors.LockedError

    verified = attempts <= config.AUTH_MAX_FAILURES and BcryptClient().verify(
        req.password, user.password
    )
    if not verified:
        if attempts < config.AUTH_MAX_FAILURES:
            raise errors.UnauthorizedError
        else:
            # the counter restarts once the lock expires.
            locked_until = int(time.time()) + config.SIGNIN_LOCK_SECONDS
            db_client.put_signin_state(req.email, 0, locked_until)
            raise errors.LockedError

    db_client.put_signin_state(req.email, 0, 0)

    if not user.options.enabled:
        raise errors.ForbiddenError

    id_token = JwtClient().encode(req.email)
    return {"id_token": id_token}


@router.post(
    path="/signin/group",
    summary="Sign in to user group",
    response_model=IdToken,
    responses={
        401: config.RES_401,
        422: config.RES_422,
    },
)
async def func(
    req: req.SignInGroup,
    jwt: JwtClaim = Depends(JwtClient().verify),
):
    user = db_client.get_user(email=jwt.email)
    group = db_client.get_group(req.group_id)

    if not user or not group:
        raise errors.UnauthorizedError

    # membership is stored on both records; require both sides to agree.
    if not user.options.enabled or not any(req.group_id == g for g in user.groups):
        raise errors.UnauthorizedError

    if not any(jwt.email == u.email for u in group.users):
        raise errors.UnauthorizedError

    id_token = JwtClient().encode(jwt.email, req.group_id)
    return {"id_token": id_token}


@router.post(
    path="/signup",
    summary="Sign up",
    response_model=Result,
    responses={
        409: config.RES_409,
        422: config.RES_422,
    },
)
async def func(
    req: req.SignUp,
):
    user = db_client.get_user(req.email)
    if (user is not None) and (user.options.enabled is True):
        raise errors.ConflictError

    # unverified signup can be replaced to issue a fresh verification code.
    user = User(
        email=req.email,
        password=BcryptClient().hash(req.password),
        groups=[],
        options={
            "enabled": False,
            "otp": f"{secrets.randbelow(1000000):06d}",
            "auth_failures": 0,
            "locked_until": 0,
        },
    )

    db_client.put_user(user)

    SmtpClient().send(
        recipient=user.email,
        subject="ユーザ仮登録が完了しました",
        body=f"以下のワンタイムパスワードを入力し、Email認証を完了してください<br>{user.options.otp}",
    )

    return {"result": "success"}


@router.post(
    path="/signup/verify",
    summary="Verify sign up",
    response_model=Result,
    responses={
        401: config.RES_401,
        403: config.RES_403,
        404: config.RES_404,
        409: config.RES_409,
        422: config.RES_422,
    },
)
async def func(
    req: req.SignUpVerify,
):
    user = db_client.get_user(req.email)
    if not user:
        raise errors.NotFoundError
    if user.options.auth_failures >= config.AUTH_MAX_FAILURES:
        raise errors.ForbiddenError
    if user.options.enabled:
        raise errors.UnauthorizedError

    if user.options.otp != req.otp:
        failures = db_client.countup_signup_failure(
            req.email,
            user.options.otp,
            user.options.auth_failures,
        )
        if failures is None:
            raise errors.ConflictError
        if failures >= config.AUTH_MAX_FAILURES:
            raise errors.ForbiddenError
        raise errors.UnauthorizedError

    if not db_client.verify_signup(
        req.email,
        req.otp,
        user.options.auth_failures,
    ):
        raise errors.ConflictError

    return {"result": "success"}


@router.post(
    path="/signout",
    summary="Sign out",
    response_model=Result,
    responses={
        401: config.RES_401,
    },
)
async def func(
    _=Depends(JwtClient().verify),
):
    return {"result": "success"}
