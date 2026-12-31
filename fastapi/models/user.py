from typing import List

from pydantic import BaseModel, EmailStr, Field

from models import last_updated


class User(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4, examples=["*****"])
    groups: List[str]
    options: "Options"
    last_updated: int = Field(**last_updated.pattern)

    class Options(BaseModel):
        enabled: bool
        otp: str = Field(min_length=0, max_length=6, examples=["123456"])
        signin_failures: int = Field(ge=0)
        locked_until: int = Field(ge=0, description="UNIX time")
