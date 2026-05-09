from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_admin_user
from app.db.session import get_db
from app.models.attempt import Attempt
from app.models.content import BudgetPlan, FraudCase, LearningResource
from app.models.question import Question, QuestionOption
from app.models.user import User
from app.schemas.content import (
    BudgetPlanResponse,
    BudgetPlanUpsertRequest,
    FraudCaseResponse,
    FraudCaseUpsertRequest,
    LearningResourceResponse,
    LearningResourceUpsertRequest,
)
from app.schemas.quiz import AdminQuestionResponse, QuestionCreateRequest

router = APIRouter(prefix="/admin", tags=["管理员"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    user_count = db.query(func.count(User.id)).scalar() or 0
    attempt_count = db.query(func.count(Attempt.id)).scalar() or 0
    question_count = db.query(func.count(Question.id)).scalar() or 0
    avg_score = db.query(func.avg(Attempt.score)).scalar()
    avg_total = db.query(func.avg(Attempt.total)).scalar()
    avg_rate = 0 if not avg_score or not avg_total else round((avg_score / avg_total) * 100, 2)
    return {
        "user_count": user_count,
        "attempt_count": attempt_count,
        "question_count": question_count,
        "avg_accuracy_rate": avg_rate,
    }


@router.get("/questions", response_model=list[AdminQuestionResponse])
def list_questions(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    questions = (
        db.query(Question)
        .options(joinedload(Question.options))
        .order_by(Question.id.asc())
        .all()
    )
    for question in questions:
        question.options.sort(key=lambda option: option.sort_order)
    return questions


@router.post("/questions", response_model=AdminQuestionResponse)
def create_question(payload: QuestionCreateRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    question = Question(title=payload.title, category=payload.category)
    db.add(question)
    db.flush()

    for option in payload.options:
        db.add(
            QuestionOption(
                question_id=question.id,
                content=option.content,
                is_correct=option.is_correct,
                sort_order=option.sort_order,
            )
        )

    db.commit()
    db.refresh(question)
    return question


@router.put("/questions/{question_id}", response_model=AdminQuestionResponse)
def update_question(
    question_id: int,
    payload: QuestionCreateRequest,
    db: Session = Depends(get_db),
    _=Depends(get_admin_user),
):
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="题目不存在")

    question.title = payload.title
    question.category = payload.category

    db.query(QuestionOption).filter(QuestionOption.question_id == question.id).delete()
    for option in payload.options:
        db.add(
            QuestionOption(
                question_id=question.id,
                content=option.content,
                is_correct=option.is_correct,
                sort_order=option.sort_order,
            )
        )

    db.commit()
    db.refresh(question)
    return question


@router.delete("/questions/{question_id}")
def delete_question(question_id: int, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="题目不存在")

    db.delete(question)
    db.commit()
    return {"message": "删除成功"}


@router.get("/resources", response_model=list[LearningResourceResponse])
def admin_list_resources(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return db.query(LearningResource).order_by(LearningResource.id.asc()).all()


@router.post("/resources", response_model=LearningResourceResponse)
def admin_create_resource(payload: LearningResourceUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = LearningResource(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/resources/{resource_id}", response_model=LearningResourceResponse)
def admin_update_resource(resource_id: int, payload: LearningResourceUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(LearningResource).filter(LearningResource.id == resource_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="学习资源不存在")
    for key, value in payload.model_dump().items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/resources/{resource_id}")
def admin_delete_resource(resource_id: int, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(LearningResource).filter(LearningResource.id == resource_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="学习资源不存在")
    db.delete(item)
    db.commit()
    return {"message": "删除成功"}


@router.get("/fraud-cases", response_model=list[FraudCaseResponse])
def admin_list_fraud_cases(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return db.query(FraudCase).order_by(FraudCase.id.desc()).all()


@router.post("/fraud-cases", response_model=FraudCaseResponse)
def admin_create_fraud_case(payload: FraudCaseUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = FraudCase(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/fraud-cases/{case_id}", response_model=FraudCaseResponse)
def admin_update_fraud_case(case_id: int, payload: FraudCaseUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(FraudCase).filter(FraudCase.id == case_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="防骗案例不存在")
    for key, value in payload.model_dump().items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/fraud-cases/{case_id}")
def admin_delete_fraud_case(case_id: int, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(FraudCase).filter(FraudCase.id == case_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="防骗案例不存在")
    db.delete(item)
    db.commit()
    return {"message": "删除成功"}


@router.get("/budget-plans", response_model=list[BudgetPlanResponse])
def admin_list_budget_plans(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return db.query(BudgetPlan).order_by(BudgetPlan.id.asc()).all()


@router.post("/budget-plans", response_model=BudgetPlanResponse)
def admin_create_budget_plan(payload: BudgetPlanUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = BudgetPlan(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/budget-plans/{plan_id}", response_model=BudgetPlanResponse)
def admin_update_budget_plan(plan_id: int, payload: BudgetPlanUpsertRequest, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(BudgetPlan).filter(BudgetPlan.id == plan_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="预算方案不存在")
    for key, value in payload.model_dump().items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/budget-plans/{plan_id}")
def admin_delete_budget_plan(plan_id: int, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    item = db.query(BudgetPlan).filter(BudgetPlan.id == plan_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="预算方案不存在")
    db.delete(item)
    db.commit()
    return {"message": "删除成功"}
