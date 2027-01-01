import time

import pytest

from .conftest import fa_client


class TestGetNodesSuccess:
    def test_get_nodes(self, id_token):
        res = fa_client.get(
            url="/api/nodes",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body: list = res.json()
        assert type(body) is list
        assert type(body[0]["group_id"]) is str
        assert type(body[0]["node_id"]) is str
        assert type(body[0]["label"]) is str
        assert type(body[0]["text"]) is str
        assert type(body[0]["children_ids"]) is list

    def test_get_node(self, id_token, root_node_id):
        res = fa_client.get(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body: dict = res.json()
        assert type(body) is dict
        assert type(body["group_id"]) is str
        assert type(body["node_id"]) is str
        assert type(body["label"]) is str
        assert type(body["text"]) is str
        assert type(body["children_ids"]) is list


class TestNodeLifecycleSuccess:
    @pytest.fixture()
    def delete_node(self, id_token):
        context = {}
        yield context

        # Delete the node if it exists and hasn't been deleted yet
        if "node" in context and not context.get("deleted"):
            res = fa_client.delete(
                url=f"/api/nodes/{context['node']['node_id']}",
                headers={"Authorization": id_token},
            )
            assert res.status_code == 200

    def test_create_and_delete_node(self, id_token, root_node_id, delete_node):
        new_node_label = str(time.time())
        res = fa_client.post(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "label": new_node_label,
                "text": "",
            },
        )
        assert res.status_code == 200
        new_node = res.json()
        delete_node["node"] = new_node

        res = fa_client.put(
            url=f"/api/nodes/{new_node['node_id']}",
            headers={"Authorization": id_token},
            json={"label": f"{new_node_label} renamed", "text": "test text"},
        )
        assert res.status_code == 200
        assert res.json()["label"] == f"{new_node_label} renamed"

        # check node is created
        res = fa_client.get(
            url=f"/api/tree",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200

        body = res.json()

        children = body["children"]
        children_ids = [i["node_id"] for i in children]
        assert new_node["node_id"] in children_ids

        # Delete the newly created node
        res = fa_client.delete(
            url=f"/api/nodes/{new_node['node_id']}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        delete_node["deleted"] = True

        # Verify the node has been deleted from the tree
        res = fa_client.get(
            url=f"/api/tree",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        body = res.json()
        children_ids = [i["node_id"] for i in body["children"]]
        assert new_node["node_id"] not in children_ids


class TestPostNodesFail:
    def test_with_bad_request(self, id_token):
        res = fa_client.post(
            url="/api/nodes/00000000-0000-0000-0000-000000000000",
            headers={"Authorization": id_token},
            json={},
        )
        assert res.status_code == 422

    def test_with_invalid_str(self, id_token):
        res = fa_client.post(
            url="/api/nodes/00000000-0000-0000-0000-000000000000",
            headers={"Authorization": id_token},
            json={
                "label": "",
                "text": "",
            },
        )
        assert res.status_code == 422


class TestPutNodesSuccess:
    @pytest.fixture()
    def reset_root_node(self, id_token, root_node_id):
        # Backup current label and text
        res = fa_client.get(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        res_json = res.json()

        yield res_json["label"], res_json["text"]

        # Restore previous label and text
        res = fa_client.put(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "label": res_json["label"],
                "text": res_json["text"],
            },
        )
        assert res.status_code == 200

    def test_update_node_fields(self, id_token, root_node_id, reset_root_node):
        original_label, _ = reset_root_node
        updates = [
            (original_label, "test text"),
            (original_label, ""),
        ]

        # Apply each update and verify the response
        for label, text in updates:
            res = fa_client.put(
                url=f"/api/nodes/{root_node_id}",
                headers={"Authorization": id_token},
                json={
                    "label": label,
                    "text": text,
                },
            )
            assert res.status_code == 200
            body = res.json()
            assert type(body) is dict
            assert body["text"] == text
            assert body["label"] == label
            assert type(body["group_id"]) is str
            assert type(body["node_id"]) is str
            assert type(body["children_ids"]) is list


class TestPutNodesFail:
    @pytest.fixture()
    def reset_root_node(self, id_token, root_node_id):
        res = fa_client.get(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        res_json = res.json()

        yield res_json["label"], res_json["text"]

        res = fa_client.put(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "label": res_json["label"],
                "text": res_json["text"],
            },
        )
        assert res.status_code == 200

    def test_cannot_rename_root_node(self, id_token, root_node_id, reset_root_node):
        original_label, original_text = reset_root_node
        res = fa_client.put(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={"label": f"{original_label} renamed", "text": "changed"},
        )
        assert res.status_code == 400

        res = fa_client.get(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200
        assert res.json()["label"] == original_label
        assert res.json()["text"] == original_text

    def test_with_bad_request(self, id_token):
        res = fa_client.put(
            url="/api/nodes/00000000-0000-0000-0000-000000000000",
            headers={"Authorization": id_token},
            json={},
        )
        assert res.status_code == 422


class TestDeleteNodesFail:
    def test_delete_root_node(self, id_token, root_node_id):
        res = fa_client.delete(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 400


class TestMoveNodeLifecycle:
    @pytest.fixture()
    def prepare_2_node(self, id_token, root_node_id):
        # First, create 2 nodes
        res = fa_client.post(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "label": "this is to be parent node",
                "text": "",
            },
        )
        assert res.status_code == 200
        to_be_parent_node = res.json()

        res = fa_client.post(
            url=f"/api/nodes/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "label": "this is to be child node",
                "text": "",
            },
        )
        assert res.status_code == 200
        to_be_child_node = res.json()

        yield [to_be_parent_node["node_id"], to_be_child_node["node_id"]]

        # Clean up
        res = fa_client.delete(
            url=f"/api/nodes/{to_be_parent_node['node_id']}",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200

    def test_move_and_reject_cycle(self, id_token, prepare_2_node):
        # Test
        to_be_parent_node_id = prepare_2_node[0]
        to_be_child_node_id = prepare_2_node[1]

        res = fa_client.put(
            url=f"/api/nodes/move/{to_be_child_node_id}",
            headers={"Authorization": id_token},
            json={
                "parent_id": to_be_parent_node_id,
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert body["result"] == "success"

        # check node is moved
        res = fa_client.get(
            url=f"/api/tree",
            headers={"Authorization": id_token},
        )
        assert res.status_code == 200

        body = res.json()
        top_children = [
            i for i in body["children"] if i["node_id"] == to_be_parent_node_id
        ]
        second_children = top_children[0]["children"]
        second_children_ids = [j["node_id"] for j in second_children]
        assert to_be_child_node_id in second_children_ids

        # Attempt to create a cycle by moving the parent node under its child
        res = fa_client.put(
            url=f"/api/nodes/move/{to_be_parent_node_id}",
            headers={"Authorization": id_token},
            json={
                "parent_id": to_be_child_node_id,
            },
        )
        assert res.status_code == 400


class TestMoveNodeFail:
    def test_move_root_node(self, id_token, root_node_id):
        res = fa_client.put(
            url=f"/api/nodes/move/{root_node_id}",
            headers={"Authorization": id_token},
            json={
                "parent_id": root_node_id,
            },
        )
        assert res.status_code == 400

    def test_with_bad_request(self, id_token):
        res = fa_client.put(
            url="/api/nodes/move/00000000-0000-0000-0000-000000000000",
            headers={"Authorization": id_token},
            json={},
        )
        assert res.status_code == 422


class TestMissingNodeIds:
    def test_node_endpoints_return_not_found(self, id_token):
        node_id = "00000000-0000-0000-0000-000000000000"
        requests = [
            (
                f"GET /api/nodes/{node_id}",
                fa_client.get(
                    url=f"/api/nodes/{node_id}",
                    headers={"Authorization": id_token},
                ),
            ),
            (
                f"PUT /api/nodes/{node_id}",
                fa_client.put(
                    url=f"/api/nodes/{node_id}",
                    headers={"Authorization": id_token},
                    json={"label": "test", "text": ""},
                ),
            ),
            (
                f"DELETE /api/nodes/{node_id}",
                fa_client.delete(
                    url=f"/api/nodes/{node_id}",
                    headers={"Authorization": id_token},
                ),
            ),
            (
                f"PUT /api/nodes/move/{node_id}",
                fa_client.put(
                    url=f"/api/nodes/move/{node_id}",
                    headers={"Authorization": id_token},
                    json={"parent_id": node_id},
                ),
            ),
        ]

        failures = [
            f"{endpoint}: expected 404, got {response.status_code}"
            for endpoint, response in requests
            if response.status_code != 404
        ]
        assert not failures, "\n".join(failures)
