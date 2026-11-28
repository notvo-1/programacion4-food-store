from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

url = settings.DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
argumentos = {"check_same_thread": False} if url.startswith("sqlite") else {}
engine = create_engine(url, connect_args=argumentos)


def create_all_tables() -> None:
    import app.modules  # noqa: F401  registra todos los modelos

    SQLModel.metadata.create_all(engine)


def session_factory() -> Session:
    return Session(engine)
