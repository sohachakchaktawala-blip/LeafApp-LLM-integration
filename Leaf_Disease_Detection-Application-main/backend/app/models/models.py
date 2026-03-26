from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class Admin(Base):
    __tablename__ = "admin"
    admin_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String, default="admin")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login_at = Column(DateTime, nullable=True)

class User(Base):
    __tablename__ = "users"
    user_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column("password_hash", String)
    phone_number = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    profile_picture_url = Column(String, nullable=True)
    is_admin = Column(Boolean, default=False)
    
    @property
    def username(self):
        return self.full_name
        
    @username.setter
    def username(self, value):
        self.full_name = value

class Dataset(Base):
    __tablename__ = "dataset"
    dataset_id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    source = Column(String, nullable=True)
    url = Column(String, nullable=True)
    total_images = Column(Integer, default=0)
    total_classes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    @property
    def image_count(self):
        return self.total_images
    @image_count.setter
    def image_count(self, value):
        self.total_images = value

    @property
    def class_count(self):
        return self.total_classes
    @class_count.setter
    def class_count(self, value):
        self.total_classes = value
        
    @property
    def file_path(self):
        return self.url
    @file_path.setter
    def file_path(self, value):
        self.url = value

    @property
    def dataset_type(self):
        return self.source
    @dataset_type.setter
    def dataset_type(self, value):
        self.source = value

class ClassificationHistory(Base):
    __tablename__ = "leaf_history_v2"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    image_path = Column(String)
    predicted_disease = Column(String)
    confidence_score = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    full_name = Column(String, nullable=True)
    email = Column(String, nullable=True)
    message = Column(String)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
