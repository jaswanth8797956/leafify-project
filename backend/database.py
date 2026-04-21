from sqlmodel import SQLModel, create_engine, Session
import os

DB_URL = os.getenv("LEAFIFY_DB_URL", "sqlite:///leafify.db")
engine = create_engine(DB_URL, echo=False)

def init_db():
    import models  # ensure models are imported for table creation
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session

