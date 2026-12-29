import config
from fastapi import APIRouter, Depends
from lib import errors
from lib.bcrypt_client import BcryptClient
from lib.dynamodb_client import DynamoDBClient
from lib.jwt_client import JwtClient
from models import req
from models.group import Group
from models.jwt import JwtClaim
from models.node import Node
from models.result import Result
from models.user import User

router = APIRouter()
db_client = DynamoDBClient()


@router.get(
    path="/users/me",
    summary="Get your user info",
    response_model=User,
    responses={
        401: config.RES_401,
    },
)
async def func(
    jwt: JwtClaim = Depends(JwtClient().verify),
):
    user = db_client.get_user(jwt.email)
    # mask the stored hash before returning the user model in the API response.
    user.password = "*****"
    return user


@router.put(
    path="/users/me/password",
    summary="Update your password",
    response_model=Result,
    responses={
        401: config.RES_401,
        422: config.RES_422,
    },
)
async def func(
    req: req.UpdatePassword,
    jwt: JwtClaim = Depends(JwtClient().verify),
):
    user = db_client.get_user(jwt.email)
    if not BcryptClient().verify(req.old_password, user.password):
        raise errors.UnauthorizedError

    hashed_new_password = BcryptClient().hash(req.new_password)

    user.password = hashed_new_password
    db_client.put_user(user)
    return {"result": "success"}


@router.delete(
    path="/users/me",
    summary="Delete your user",
    response_model=Result,
    responses={
        401: config.RES_401,
        404: config.RES_404,
        409: config.RES_409,
    },
)
async def func(
    jwt: JwtClaim = Depends(JwtClient().verify),
):
    user = db_client.get_user(jwt.email)
    if user is None:
        raise errors.NotFoundError

    groups_to_update: list[tuple[Group, list[Group.User]]] = []
    groups_to_delete: list[Group] = []

    # validate all groups before writing anything, and process duplicate IDs once.
    for group_id in dict.fromkeys(user.groups):
        group = db_client.get_group(group_id)
        if group is None:
            continue

        user_memberships = [
            member for member in group.users if member.email == user.email
        ]
        remaining_users = [
            member for member in group.users if member.email != user.email
        ]

        if remaining_users:
            # prevent the only administrator from leaving a shared group.
            is_only_admin = any(
                member.role == "admin" for member in user_memberships
            ) and not any(member.role == "admin" for member in remaining_users)
            if is_only_admin:
                raise errors.ConflictError

            if user_memberships:
                groups_to_update.append((group, remaining_users))
        else:
            groups_to_delete.append(group)

    # fetch nodes for groups that will become empty before applying the changes.
    groups_with_nodes: list[tuple[Group, list[Node]]] = [
        (group, db_client.get_nodes(group.group_id)) for group in groups_to_delete
    ]

    for group, remaining_users in groups_to_update:
        group.users = remaining_users
        db_client.put_group(group)

    for group, nodes in groups_with_nodes:
        for node in nodes:
            db_client.delete_node(node)
        db_client.delete_group(group)

    db_client.delete_user(user)
    return {"result": "success"}
