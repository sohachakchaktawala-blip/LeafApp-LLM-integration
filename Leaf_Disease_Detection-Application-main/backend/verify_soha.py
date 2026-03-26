import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import SessionLocal
from app.models import models
from app.core import security

db = SessionLocal()
user = db.query(models.User).filter(models.User.email == "sohachakchaktawala@gmail.com").first()

if user:
    print("User found!")
    print("Hash length:", len(user.hashed_password))  # type: ignore
    is_valid = security.verify_password("soha17122004", user.hashed_password)
    print("Password matches:", is_valid)
else:
    print("User not found!")

db.close()
