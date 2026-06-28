from fastapi import APIRouter, Depends, HTTPException, status, Header
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database.session import get_db
from app.models.expense import Expense
from app.models.user import User

router = APIRouter(prefix="/expenses", tags=["AI Advisory Core Engine"])

# --- DATA SCHEMAS (PYDANTIC) ---
class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: str

class ExpenseResponse(ExpenseCreate):
    id: int
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class FinancialSetupUpdate(BaseModel):
    monthly_salary: float
    savings_goal: float


# --- HELPER MATRIX: AUTOMATIC CONTEXT INITIALIZER ---
def get_or_create_context_user(db: Session, username: str) -> User:
    user = db.query(User).filter(User.username == username).first()
    if not user:
        user = User(
            username=username, 
            email=f"{username}@local.ai", 
            hashed_password="dynamic_session_hash",
            monthly_salary=0.0,  # Starts perfectly clean at zero
            savings_goal=0.0     
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


# --- OPERATIONAL BACKEND ROUTE APIS ---

@router.put("/user-profile", status_code=status.HTTP_200_OK)
def update_financial_profile(setup: FinancialSetupUpdate, db: Session = Depends(get_db), x_user_node: Optional[str] = Header(default="chandrasekhar")):
    """
    Saves and updates profile data fields. 
    If the user does not exist yet, it automatically provisions them.
    """
    user = get_or_create_context_user(db, x_user_node)
    
    user.monthly_salary = setup.monthly_salary
    user.savings_goal = setup.savings_goal
    
    db.commit()
    db.refresh(user)
    return {"status": "success", "monthly_salary": user.monthly_salary, "savings_goal": user.savings_goal}


@router.post("/", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(expense_in: ExpenseCreate, db: Session = Depends(get_db), x_user_node: Optional[str] = Header(default="chandrasekhar")):
    """Logs a transactional ledger node to the specific user profile context"""
    user = get_or_create_context_user(db, x_user_node)
    
    new_expense = Expense(
        title=expense_in.title,
        amount=expense_in.amount,
        category=expense_in.category,
        user_id=user.id
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense


@router.get("/", response_model=List[ExpenseResponse])
def get_user_expenses(db: Session = Depends(get_db), x_user_node: Optional[str] = Header(default="chandrasekhar")):
    """Fetches all operational outflow nodes recorded under this session user"""
    user = get_or_create_context_user(db, x_user_node)
    return db.query(Expense).filter(Expense.user_id == user.id).all()


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, db: Session = Depends(get_db), x_user_node: Optional[str] = Header(default="chandrasekhar")):
    """Purges a transaction row safely out of the SQLite data table"""
    user = get_or_create_context_user(db, x_user_node)
    expense = db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == user.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Transaction entry node not found")
    db.delete(expense)
    db.commit()
    return


@router.get("/ai-diagnostics")
def get_ai_diagnostics(db: Session = Depends(get_db), x_user_node: Optional[str] = Header(default="chandrasekhar")):
    user = get_or_create_context_user(db, x_user_node)
    expenses = db.query(Expense).filter(Expense.user_id == user.id).all()
    
    salary = user.monthly_salary  
    target_savings = user.savings_goal
    
    total_spent = sum(e.amount for e in expenses)
    remaining_balance = salary - total_spent
    savings_gap = max(0.0, target_savings - remaining_balance)
    
    category_map = {}
    for e in expenses:
        category_map[e.category] = category_map.get(e.category, 0.0) + e.amount
        
    if category_map:
        highest_category = max(category_map, key=category_map.get)
        highest_value = category_map.get(highest_category, 0.0)
        highest_category_str = f"{highest_category} (₹{highest_value:.2f})"
    else:
        highest_category_str = "None"
    
    health_score = 100
    reasons = []
    
    if salary == 0.0:
        health_score = 0
        reasons.append("⚠ Profile Configuration Required: Please update your Monthly Salary to initialize calculations.")
    else:
        if savings_gap > 0 and total_spent > 0 and target_savings > 0:
            deduction = min(30, int((savings_gap / target_savings) * 30))
            health_score -= deduction
            reasons.append(f"⚠ Savings target gap deficit of ₹{savings_gap:.2f}")
        elif target_savings == 0:
            reasons.append("✓ Base Profile Goal: Savings target parameters are tracking with zero constraints")
        else:
            reasons.append("✓ Consistently tracking inside target savings velocity")
            
        food_spent = category_map.get("Food", 0.0)
        if food_spent > (salary * 0.20):
            health_score -= 15
            reasons.append(f"⚠ Overspending Warning: Food consumes {(food_spent/salary)*100:.1f}% of total salary")
        
        ent_spent = category_map.get("Entertainment", 0.0)
        if ent_spent > 5000:
            health_score -= 10
            reasons.append("⚠ High entertainment burn volume detected")

    health_score = max(0, health_score)
    
    recommendations = []
    if salary == 0.0:
        recommendations.append("Setup node baseline configurations to generate financial advice plans.")
    else:
        if food_spent > 0:
            recommendations.append("Food Audit: Carry home-cooked lunches to your workplace and trim food delivery app orders by 25%.")
        if category_map.get("Shopping", 0.0) > 0:
            recommendations.append("Shopping Rule: Enforce a strict 48-hour cool-down window on all non-essential cart items.")
            
    if not recommendations:
        recommendations.append("System Stable: Keep committing transaction points to unlock refined machine telemetry profiles.")

    return {
        "salary": salary,
        "total_spent": total_spent,
        "remaining_balance": remaining_balance,
        "savings_goal": target_savings,
        "savings_gap": savings_gap,
        "health_score": health_score,
        "reasons": reasons,
        "highest_category": highest_category_str,
        "recommendations": recommendations,
        "chart_data": [{"name": k, "value": v} for k, v in category_map.items()]
    }