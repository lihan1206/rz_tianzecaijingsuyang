from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.content import BudgetPlan, FraudCase, LearningResource
from app.models.user import User
from app.schemas.content import BudgetPlanResponse, FraudCaseResponse, LearningResourceResponse

router = APIRouter(prefix="/content", tags=["扩展内容"])


@router.get("/resources", response_model=list[LearningResourceResponse])
def get_resources(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(LearningResource).order_by(LearningResource.id.asc()).all()


@router.get("/fraud-cases", response_model=list[FraudCaseResponse])
def get_fraud_cases(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(FraudCase).order_by(FraudCase.id.desc()).all()


@router.get("/budget-plans", response_model=list[BudgetPlanResponse])
def get_budget_plans(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(BudgetPlan).order_by(BudgetPlan.id.asc()).all()
