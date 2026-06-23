from sqlalchemy import Column, Integer, String, JSON
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True) # Supabase UUID
    email = Column(String, unique=True, index=True)
    # hashed_password removed, handled by Supabase Auth
    full_name = Column(String)
    phone = Column(String, nullable=True)
    home_location = Column(JSON, nullable=True)
    workplace_location = Column(JSON, nullable=True)
    frequent_locations = Column(JSON, default=[])
    messaging_ids = Column(JSON, default={}) # Stores IDs for Telegram, etc.
