import os
import urllib.parse
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# 1. We cleanly isolate your password string
raw_password = "Chanti123@"

# 2. We safely URL-encode the password so the @@ characters don't break the connection string
encoded_password = urllib.parse.quote_plus(raw_password)

# 3. We construct the perfect, clean Windows TCP/IP connection URL
DATABASE_URL = f"postgresql://postgres:{encoded_password}@127.0.0.1:5432/afinance"

engine = create_engine(
    DATABASE_URL,
    
    pool_pre_ping=True,
    pool_size=20,
    max_overflow=10
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()