from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.core.security import get_password_hash, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication Layer"])

# Pydantic data validation schemas
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if a user with this email address already exists
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="An account with this email address is already registered."
        )
    
    # Securely hash the plain text password
    hashed_password = get_password_hash(user_in.password)
    
    # Create the database record instance
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=hashed_password,
        monthly_income=0.00
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Issue a secure login token immediately upon registration complete
    access_token = create_access_token(subject=new_user.id)
    return {"access_token": access_token, "token_type": "bearer"}