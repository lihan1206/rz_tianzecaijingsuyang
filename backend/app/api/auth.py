import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.security import create_access_token, get_password_hash, verify_password
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserProfile
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["鉴权"])
logger = logging.getLogger(__name__)


@router.post("/register", response_model=UserProfile)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if payload.email:
        existing_email = db.query(User).filter(User.email == payload.email).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="该邮箱已注册")
    if payload.phone:
        existing_phone = db.query(User).filter(User.phone == payload.phone).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="该手机号已注册")

    user = User(
        email=payload.email,
        phone=payload.phone,
        name=payload.name,
        password_hash=get_password_hash(payload.password),
        is_admin=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    logger.info("用户注册成功: %s", user.email or user.phone)
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(or_(User.email == payload.account, User.phone == payload.account)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="账号或密码错误")

    token = create_access_token(str(user.id))
    logger.info("用户登录成功: %s", user.email or user.phone)
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserProfile)
def me(user: User = Depends(get_current_user)):
    return user
