import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
from app.models import models
from app.core.security import get_password_hash

backend_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(backend_dir, ".env"))
db_raw = os.getenv("DATABASE_URL", "sqlite:///./leaf_disease.db")
if db_raw.startswith("sqlite:///./"):
    db_raw = f"sqlite:///{os.path.join(backend_dir, db_raw.replace('sqlite:///./', ''))}"

engine = create_engine(db_raw)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

def setup_soha():
    email = "sohachakchaktawala@gmail.com"
    password = "soha17122004"
    username = "soha"
    
    existing = db.query(models.User).filter(models.User.email == email).first()
    if existing:
        existing.hashed_password = get_password_hash(password)  # type: ignore
        existing.is_admin = True  # type: ignore
        print(f"Updated existing user {email} with new password and made them admin.")
    else:
        hashed_password = get_password_hash(password)
        new_user = models.User(
            full_name=username,
            email=email,
            hashed_password=hashed_password,
            is_admin=True
        )
        db.add(new_user)
        print(f"Created new admin user: {email}")
        
    db.commit()
    db.close()

if __name__ == "__main__":
    setup_soha()
