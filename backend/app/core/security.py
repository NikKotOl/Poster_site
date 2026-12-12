from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.core.config import settings

password_hash = PasswordHash.recommended()


def create_token(user_id: int) -> str:
    expires = datetime.now(UTC) + timedelta(hours=24)
    return jwt.encode({"sub": str(user_id), "exp": expires}, settings.JWT_SECRET, algorithm="HS256")


def decode_token(token: str) -> int:
    payload = jwt.decode(
        token, settings.JWT_SECRET, algorithms=["HS256"], options={"require": ["sub", "exp"]}
    )
    return int(payload["sub"])
