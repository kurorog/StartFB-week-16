from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List
import json


class Settings(BaseSettings):
    APP_NAME: str = "Доступный город"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "dev-secret-key-change-in-production"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://dguser:changeme123@db:5432/dostupny_gorod"
    POSTGRES_DB: str = "dostupny_gorod"
    POSTGRES_USER: str = "dguser"
    POSTGRES_PASSWORD: str = "changeme123"

    # Redis
    REDIS_URL: str = "redis://redis:6379/0"

    # JWT
    JWT_SECRET: str = "dev-jwt-secret-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080   # 7 дней
    REFRESH_TOKEN_EXPIRE_DAYS: int = 60

    # External APIs
    OSRM_URL: str = "https://routing.openstreetmap.de/routed-foot/route/v1"
    OVERPASS_URL: str = "https://overpass-api.de/api/interpreter"
    NOMINATIM_URL: str = "https://nominatim.openstreetmap.org"

    # Admin account (создаётся автоматически при старте)
    ADMIN_EMAIL: str = "admin@dostupny-gorod.ru"
    ADMIN_PASSWORD: str = "Admin1234!"
    ADMIN_NAME: str = "Администратор"

    # CORS
    # Можно передать как JSON-массив: '["https://app.vercel.app","http://localhost"]'
    # или как строку с запятыми: "https://app.vercel.app,http://localhost"
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost",
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:5173",
        "http://localhost:80",
    ]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_origins(cls, v):
        if isinstance(v, str):
            v = v.strip()
            if v.startswith("["):
                return json.loads(v)
            return [o.strip() for o in v.split(",") if o.strip()]
        return v

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"


settings = Settings()
