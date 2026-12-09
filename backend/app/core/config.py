from pydantic_settings import BaseSettings, SettingsConfigDict

# Конфигурация базы данных
class Settings(BaseSettings):
    DATABASE_URL: str

    model_config = SettingsConfigDict(
        env_file = ".env",
        env_file_encoding = "utf-8",
        extra = "ignore",
    )

# Конфигурация S3-хранилища ()

settings = Settings()