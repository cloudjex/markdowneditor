import time
from unittest.mock import Mock, call
from uuid import uuid4

import pytest

from models.group import Group
from models.node import Node
from models.user import User
from routers import groups as groups_router

from .conftest import EMAIL, GROUP_ID, PASSWORD, fa_client


class TestGetGroupsSuccess:
    def test_get_groups(self, id_token):
        res = fa_client.get(
            url="/api/groups",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body: list = res.json()
        assert type(body) is list
        assert type(body[0]["group_id"]) is str
        assert type(body[0]["group_name"]) is str
        assert type(body[0]["users"]) is list
        assert type(body[0]["users"][0]) is dict
        assert type(body[0]["users"][0]["email"]) is str
        assert type(body[0]["users"][0]["role"]) is str

    def test_get_group(self, id_token):
        res = fa_client.get(
            url=f"/api/groups/{GROUP_ID}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body = res.json()
        assert type(body) is dict
        assert body["group_id"] == GROUP_ID
        assert type(body["group_name"]) is str
        assert type(body["users"]) is list
        assert type(body["users"][0]) is dict
        assert type(body["users"][0]["email"]) is str
        assert type(body["users"][0]["role"]) is str


class TestGetGroupsFail:
    def test_with_invalid_token(self, invalid_id_token):
        res = fa_client.get(
            url="/api/groups",
            headers={"Authorization": invalid_id_token},
        )
        assert res.status_code == 401

    def test_get_non_exist_group(self, id_token):
        res = fa_client.get(
            url=f"/api/groups/00000000-0000-0000-0000-000000000000",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 404


class TestPostGroupsSuccess:
    @pytest.fixture()
    def delete_group(self, id_token):
        context = {}
        yield context

        # Clean up
        group_id = context["group_id"]
        res = fa_client.delete(
            url=f"/api/groups/{group_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200

    def test_post_group(self, id_token, delete_group):
        group_name = str(time.time())
        res = fa_client.post(
            url="/api/groups",
            headers={"Authorization": id_token},
            json={
                "group_name": group_name,
            },
        )
        assert res.status_code == 200
        body = res.json()
        group_id = body["group_id"]
        assert type(group_id) is str
        assert body["group_name"] == group_name

        # check if group is added to db
        res = fa_client.get(
            url="/api/groups",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body: list = res.json()

        group = next((g for g in body if g["group_id"] == group_id), None)
        assert group is not None
        assert group["users"][0]["email"] == EMAIL
        assert group["users"][0]["role"] == "admin"

        # check if group is added to user's groups
        res = fa_client.get(
            url="/api/users/me",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body = res.json()
        assert type(body["groups"]) is list
        assert body["groups"][-1] == group_id

        # return context to fixture
        delete_group["group_id"] = group_id


class TestPostGroupsFail:
    def test_with_invalid_token(self, invalid_id_token):
        res = fa_client.post(
            url="/api/groups",
            headers={"Authorization": invalid_id_token},
            json={
                "group_name": "Test",
            },
        )
        assert res.status_code == 401

    def test_with_invalid_body(self, id_token):
        res = fa_client.post(
            url="/api/groups",
            headers={"Authorization": id_token},
            json={
                "group_name": "",
            },
        )
        assert res.status_code == 422

    def test_with_missing_group_name(self, id_token):
        res = fa_client.post(
            url="/api/groups",
            headers={"Authorization": id_token},
            json={},
        )
        assert res.status_code == 422


class TestLastUpdated:
    def test_group_and_node_writes_set_last_updated(self, monkeypatch):
        db_client = groups_router.db_client
        group = Group(group_id=str(uuid4()), group_name="temp", users=[])
        node = Node(
            group_id=group.group_id,
            node_id=str(uuid4()),
            label="temp",
            text="",
            children_ids=[],
        )
        monkeypatch.setattr("models.last_updated.now", lambda: 1000)
        db_client.put_group(group)
        db_client.put_node(node)

        saved_group = db_client.get_group(group.group_id)
        saved_node = db_client.get_node(group.group_id, node.node_id)
        db_client.delete_node(node)
        db_client.delete_group(group)

        assert saved_group.last_updated == 1000
        assert saved_node.last_updated == 1000


class TestDeleteGroups:
    def test_delete_group_removes_membership_from_all_users(
        self, id_token, monkeypatch
    ):
        options = {"enabled": True, "otp": "", "signin_failures": 0, "locked_until": 0}
        user = User(
            email=EMAIL,
            password=PASSWORD,
            groups=[GROUP_ID],
            options=options,
        )
        other_user = User(
            email="other@cloudjex.com",
            password=PASSWORD,
            groups=[GROUP_ID, "another-group"],
            options=options,
        )
        group = Group(
            group_id=GROUP_ID,
            group_name="Shared",
            users=[
                Group.User(email=EMAIL, role="admin"),
                Group.User(email=other_user.email, role="member"),
            ],
        )
        db_client = Mock()
        db_client.get_group.return_value = group
        db_client.get_user.side_effect = [user, other_user]
        db_client.get_nodes.return_value = []
        monkeypatch.setattr(groups_router, "db_client", db_client)

        res = fa_client.delete(
            url=f"/api/groups/{GROUP_ID}",
            headers={"Authorization": id_token},
        )

        assert res.status_code == 200
        assert user.groups == []
        assert other_user.groups == ["another-group"]
        db_client.put_user.assert_has_calls([call(user), call(other_user)])
        db_client.delete_group.assert_called_once_with(group)
