from typing import List

from pydantic import BaseModel, EmailStr, Field

from models import last_updated
from models.uuid4_str import pattern


class Group(BaseModel):
    group_id: str = Field(**pattern)
    group_name: str = Field(min_length=1)
    users: List["User"]
    last_updated: int = Field(**last_updated.pattern)

    class User(BaseModel):
        email: EmailStr
        role: str
