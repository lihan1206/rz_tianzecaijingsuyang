from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.attempt import Attempt
from app.models.question import Question
from app.models.user import User
from app.schemas.quiz import (
    AttemptResponse,
    QuestionResponse,
    SubmitQuizRequest,
    SubmitQuizResponse,
)

router = APIRouter(prefix="/quiz", tags=["测评"])


def calculate_level(score: int, total: int) -> tuple[str, str]:
    ratio = score / total if total else 0
    if ratio < 0.5:
        return "初级", "建议先学习预算管理、储蓄与防诈骗基础知识，每周完成一篇财经入门阅读。"
    if ratio < 0.8:
        return "中级", "你已具备较好的财经常识，建议加强风险分散、长期投资和税务规划能力。"
    return "高级", "你的财经素养表现优秀，建议持续跟踪宏观经济与资产配置，形成长期策略。"


@router.get("/questions", response_model=list[QuestionResponse])
def get_questions(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    questions = (
        db.query(Question)
        .options(joinedload(Question.options))
        .order_by(Question.id.asc())
        .all()
    )

    for question in questions:
        question.options.sort(key=lambda option: option.sort_order)
    return questions


@router.post("/submit", response_model=SubmitQuizResponse)
def submit_quiz(
    payload: SubmitQuizRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    question_ids = [item.question_id for item in payload.answers]
    questions = (
        db.query(Question)
        .options(joinedload(Question.options))
        .filter(Question.id.in_(question_ids))
        .all()
    )
    question_map = {question.id: question for question in questions}

    if len(question_map) != len(set(question_ids)):
        raise HTTPException(status_code=400, detail="提交数据包含无效题目")

    score = 0
    normalized_answers: list[dict] = []
    for item in payload.answers:
        question = question_map[item.question_id]
        correct_option = next((option for option in question.options if option.is_correct), None)
        if not correct_option:
            raise HTTPException(status_code=500, detail="题目配置异常，缺少正确答案")

        if correct_option.id == item.option_id:
            score += 1

        normalized_answers.append(
            {
                "question_id": item.question_id,
                "selected_option_id": item.option_id,
                "correct_option_id": correct_option.id,
            }
        )

    total = len(payload.answers)
    level, suggestion = calculate_level(score, total)
    attempt = Attempt(
        user_id=user.id,
        score=score,
        total=total,
        level=level,
        suggestion=suggestion,
        answers=normalized_answers,
    )
    db.add(attempt)
    db.commit()

    return SubmitQuizResponse(score=score, total=total, level=level, suggestion=suggestion)


@router.get("/history", response_model=list[AttemptResponse])
def get_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    attempts = (
        db.query(Attempt)
        .filter(Attempt.user_id == user.id)
        .order_by(Attempt.created_at.desc())
        .all()
    )

    return [
        AttemptResponse(
            id=attempt.id,
            score=attempt.score,
            total=attempt.total,
            level=attempt.level,
            suggestion=attempt.suggestion,
            created_at=attempt.created_at.replace(tzinfo=timezone.utc).isoformat(),
        )
        for attempt in attempts
    ]
