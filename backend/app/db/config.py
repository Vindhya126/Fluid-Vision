from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        protected_namespaces=("settings_",),
        extra="ignore",
    )

    # Database
    database_url: str = "sqlite+aiosqlite:///./fluid_vision.db"

    # Model
    model_path: str = "ml/artifacts/config_b_model_8_features.joblib"
    metadata_path: str = "ml/artifacts/config_b_metadata_8_features.json"

    # Auth / JWT
    secret_key: str = Field(
        default="fluid-vision-dev-secret-key-change-in-production",
        description="Secret key for signing JWT tokens",
    )
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days


settings = Settings()
