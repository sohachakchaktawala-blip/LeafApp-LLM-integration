import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
from app.models import models
from app.core.security import get_password_hash

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./leaf_disease.db")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

def reset_and_list():
    users = db.query(models.User).all()
    print("Users in database:")
    for u in users:
        print(f"- Email: {u.email}, Username: {u.full_name}, IsAdmin: {u.is_admin}")
        if u.email == "admin@example.com":  # type: ignore
            u.hashed_password = get_password_hash("admin123")  # type: ignore
            print(f"  -> Reset password for {u.email} to 'admin123'")
    db.commit()
    db.close()

if __name__ == "__main__":
    reset_and_list()
