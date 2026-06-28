from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # NEW: Core Profile Financial Setup Allocations
    monthly_salary = Column(Float, default=45000.0)  # Default fallbacks
    savings_goal = Column(Float, default=15000.0)
    rent_allocation = Column(Float, default=12000.0)
    utilities_allocation = Column(Float, default=3000.0)

    expenses = relationship("Expense", back_populates="user", cascade="all, delete-orphan")