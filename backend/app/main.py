from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.session import Base, engine, SessionLocal

# Core Table Schema Initializations
from app.models.user import User
from app.models.expense import Expense

# Automatically forces PostgreSQL to build/update tables when the app launches
Base.metadata.create_all(bind=engine)

# FIXED: Auto-seed User ID 1 if it doesn't exist yet to prevent 500 exceptions
db = SessionLocal()
try:
    default_user = db.query(User).filter(User.id == 1).first()
    if not default_user:
        new_user = User(
            id=1,
            username="chandrasekhar",
            email="chandrasekharandela32@gmail.com",
            hashed_password="placeholder_security_hash",
            monthly_salary=45000.0,
            savings_goal=15000.0
        )
        db.add(new_user)
        db.commit()
        print("Database Initialized: Default user profile seeded successfully.")
except Exception as e:
    print(f"User check/seed error: {e}")
finally:
    db.close()

app = FastAPI(title="AI-Powered Personal Finance Core Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Active Application Routing Mounts
from app.routers import auth, expenses

app.include_router(auth.router)
app.include_router(expenses.router)

@app.get("/healthz")
def dynamic_health_liveness_check():
    return {"status": "operational", "message": "AI Diagnostics Engine Active"}