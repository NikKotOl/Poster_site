from pathlib import Path
from secrets import token_hex

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    DATABASE_URL: str
    # Для локального запуска без своего ключа токены действуют до перезапуска.
    JWT_SECRET: str = Field(default_factory=lambda: token_hex(32), min_length=32)
    UPLOAD_DIR: Path = BACKEND_DIR / "uploads"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=(BACKEND_DIR / ".env", BACKEND_DIR / ".env.local"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
