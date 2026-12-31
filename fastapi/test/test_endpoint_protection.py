from .conftest import GROUP_ID, fa_client


def test_protected_endpoints_reject_invalid_token():
    headers = {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InRlc3RAY2xvdWRqZXguY29tIiwiZ3JvdXBfaWQiOiJhNGJhYTU4My1mMzI3LTQ3ZGItYTk4OS0wYTllMDM4NmYyYTIiLCJpc3MiOiJ3d3cuY2xvdWRqZXguY29tIiwiYXVkIjoid3d3LmNsb3VkamV4LmNvbSIsImlhdCI6MTc3MTMyNDU5MSwiZXhwIjoxNzcxMzI4MTkxfQ.WTr84SqVsspaRLlOD62oZv0JQiwxbC9r0dhEsEbt2Qg"
    }

    requests = [
        (
            "POST /api/signin/group",
            fa_client.post(
                url="/api/signin/group",
                headers=headers,
                json={"group_id": GROUP_ID},
            ),
        ),
        (
            "POST /api/signout",
            fa_client.post(
                url="/api/signout",
                headers=headers,
            ),
        ),
        (
            "GET /api/groups",
            fa_client.get(
                url="/api/groups",
                headers=headers,
            ),
        ),
        (
            "POST /api/groups",
            fa_client.post(
                url="/api/groups",
                headers=headers,
                json={"group_name": "Test"},
            ),
        ),
        (
            "GET /api/nodes",
            fa_client.get(
                url="/api/nodes",
                headers=headers,
            ),
        ),
        (
            "GET /api/nodes/{node_id}",
            fa_client.get(
                url="/api/nodes/00000000-0000-0000-0000-000000000000",
                headers=headers,
            ),
        ),
        (
            "POST /api/nodes/{parent_id}",
            fa_client.post(
                url="/api/nodes/00000000-0000-0000-0000-000000000000",
                headers=headers,
            ),
        ),
        (
            "PUT /api/nodes/{node_id}",
            fa_client.put(
                url="/api/nodes/00000000-0000-0000-0000-000000000000",
                headers=headers,
            ),
        ),
        (
            "DELETE /api/nodes/{node_id}",
            fa_client.delete(
                url="/api/nodes/00000000-0000-0000-0000-000000000000",
                headers=headers,
            ),
        ),
        (
            "PUT /api/nodes/move/{node_id}",
            fa_client.put(
                url="/api/nodes/move/00000000-0000-0000-0000-000000000000",
                headers=headers,
                json={"parent_id": "00000000-0000-0000-0000-000000000000"},
            ),
        ),
        (
            "GET /api/tree",
            fa_client.get(
                url="/api/tree",
                headers=headers,
            ),
        ),
        (
            "GET /api/users/me",
            fa_client.get(
                url="/api/users/me",
                headers=headers,
            ),
        ),
        (
            "PUT /api/users/me/password",
            fa_client.put(
                url="/api/users/me/password",
                headers=headers,
                json={"old_password": "test", "new_password": "test"},
            ),
        ),
    ]

    failures = [
        f"{endpoint}: expected 401, got {response.status_code}"
        for endpoint, response in requests
        if response.status_code != 401
    ]
    assert not failures, "\n".join(failures)
