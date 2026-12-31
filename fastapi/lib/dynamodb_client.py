import boto3
from boto3.dynamodb.conditions import Key
from mypy_boto3_dynamodb import service_resource

import config
from models.group import Group
from models.node import Node
from models.user import User


class DynamoDBClient:
    def __init__(self):
        self._resource: service_resource = boto3.resource("dynamodb")
        self._db_client = self._resource.Table(config.TABLE_NAME)

    ###############################
    # for user
    ###############################
    def get_user(self, email: str) -> User | None:
        response = self._db_client.get_item(
            Key={
                "PK": f"EMAIL#{email}",
                "SK": "USER",
            }
        )
        item = response.get("Item")

        if item is None:
            return None
        else:
            item["PK"] = item.pop("PK").removeprefix("EMAIL#")
            return User(
                email=item["PK"],
                password=item["password"],
                groups=item["groups"],
                options=item["options"],
            )

    def put_user(self, user: User) -> None:
        self._db_client.put_item(
            Item={
                "PK": f"EMAIL#{user.email}",
                "SK": "USER",
                "password": user.password,
                "groups": user.groups,
                "options": user.options.model_dump(),
            }
        )

    def count_signin_attempt(self, email: str, now: int) -> int | None:
        """Atomically count a sign-in attempt. Return None while the account is locked."""
        try:
            response = self._db_client.update_item(
                Key={
                    "PK": f"EMAIL#{email}",
                    "SK": "USER",
                },
                UpdateExpression="SET #options.signin_failures = if_not_exists(#options.signin_failures, :zero) + :one",
                ConditionExpression="attribute_exists(PK) AND (attribute_not_exists(#options.locked_until) OR #options.locked_until <= :now)",
                ExpressionAttributeNames={"#options": "options"},
                ExpressionAttributeValues={":zero": 0, ":one": 1, ":now": now},
                ReturnValues="UPDATED_NEW",
            )
        except self._resource.meta.client.exceptions.ConditionalCheckFailedException:
            return None
        return int(response["Attributes"]["options"]["signin_failures"])

    def put_signin_state(self, email: str, failures: int, locked_until: int) -> None:
        self._db_client.update_item(
            Key={
                "PK": f"EMAIL#{email}",
                "SK": "USER",
            },
            UpdateExpression="SET #options.signin_failures = :failures, #options.locked_until = :locked_until",
            ConditionExpression="attribute_exists(PK)",
            ExpressionAttributeNames={"#options": "options"},
            ExpressionAttributeValues={
                ":failures": failures,
                ":locked_until": locked_until,
            },
        )

    def delete_user(self, user: User) -> None:
        self._db_client.delete_item(
            Key={
                "PK": f"EMAIL#{user.email}",
                "SK": "USER",
            }
        )

    ###############################
    # for group
    ###############################
    def get_group(self, group_id: str) -> Group | None:
        response = self._db_client.get_item(
            Key={
                "PK": f"GROUP_ID#{group_id}",
                "SK": "USER_GROUP",
            }
        )
        item = response.get("Item")

        if item is None:
            return None
        else:
            item["PK"] = item.pop("PK").removeprefix("GROUP_ID#")
            return Group(
                group_id=item["PK"],
                group_name=item["group_name"],
                users=item["users"],
            )

    def put_group(self, group: Group) -> None:
        self._db_client.put_item(
            Item={
                "PK": f"GROUP_ID#{group.group_id}",
                "SK": "USER_GROUP",
                "group_name": group.group_name,
                "users": [u.model_dump() for u in group.users],
            }
        )

    def delete_group(self, group: Group) -> None:
        self._db_client.delete_item(
            Key={
                "PK": f"GROUP_ID#{group.group_id}",
                "SK": "USER_GROUP",
            }
        )

    ###############################
    # for node
    ###############################
    def get_node(self, group_id: str, node_id: str) -> Node | None:
        response = self._db_client.get_item(
            Key={
                "PK": f"GROUP_ID#{group_id}",
                "SK": f"NODE#{node_id}",
            }
        )
        item = response.get("Item")

        if item is None:
            return None
        else:
            item["PK"] = item.pop("PK").removeprefix("GROUP_ID#")
            item["SK"] = item.pop("SK").removeprefix("NODE#")
            return Node(
                group_id=item["PK"],
                node_id=item["SK"],
                label=item["label"],
                text=item["text"],
                children_ids=item["children_ids"],
            )

    def get_nodes(self, group_id: str) -> list[Node]:
        key_condition = Key("PK").eq(f"GROUP_ID#{group_id}") & Key("SK").begins_with(
            "NODE#"
        )
        response = self._db_client.query(KeyConditionExpression=key_condition)
        items = response.get("Items", [])

        # query may return only part of the group, so follow every page.
        last_evaluated_key = response.get("LastEvaluatedKey")
        while last_evaluated_key is not None:
            response = self._db_client.query(
                KeyConditionExpression=key_condition,
                ExclusiveStartKey=last_evaluated_key,
            )
            items.extend(response.get("Items", []))
            last_evaluated_key = response.get("LastEvaluatedKey")

        nodes = []
        for item in items:
            item["PK"] = item.pop("PK").removeprefix("GROUP_ID#")
            item["SK"] = item.pop("SK").removeprefix("NODE#")
            nodes.append(
                Node(
                    group_id=item["PK"],
                    node_id=item["SK"],
                    label=item["label"],
                    text=item["text"],
                    children_ids=item["children_ids"],
                )
            )
        return nodes

    def put_node(self, node: Node) -> None:
        self._db_client.put_item(
            Item={
                "PK": f"GROUP_ID#{node.group_id}",
                "SK": f"NODE#{node.node_id}",
                "label": node.label,
                "text": node.text,
                "children_ids": node.children_ids,
            }
        )

    def delete_node(self, node: Node) -> None:
        self._db_client.delete_item(
            Key={
                "PK": f"GROUP_ID#{node.group_id}",
                "SK": f"NODE#{node.node_id}",
            }
        )
