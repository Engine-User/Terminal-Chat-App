from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./chatbot.db"
    GROQ_API_KEY: str
    GROQ_MODEL: str = "llama-3.1-8b-instant"
    SYSTEM_PROMPT: str = (
        "You are a helpful, concise assistant. "
        "Answer clearly and directly. "
        "If you don't know something, say so."
    )
    MAX_HISTORY_MESSAGES: int = 20

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
    )


settings = Settings()
