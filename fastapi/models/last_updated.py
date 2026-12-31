import time

from pydantic import Field


def now() -> int:
    return int(time.time())


pattern = {
    "default_factory": now,
    "ge": 0,
    "description": "UNIX time",
}
