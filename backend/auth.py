from datetime import datetime, timedelta
from typing import Optional
import os
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlmodel import select
from sqlmodel import Session
from passlib.context import CryptContext
from jose import JWTError, jwt
from pydantic import BaseModel, EmailStr
from database import get_session
from models import User

router = APIRouter(prefix="/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

JWT_SECRET = os.getenv("LEAFIFY_JWT_SECRET", "dev-secret-change")
JWT_ALG = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("LEAFIFY_JWT_EXPIRE_MIN", "60"))
RESET_TOKEN_EXPIRE_MINUTES = 30

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    return pwd_context.verify(password, password_hash)

def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode = {"sub": subject, "exp": expire}
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALG)

def create_reset_token(email: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)
    to_encode = {"sub": email, "exp": expire, "scope": "password_reset"}
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALG)

def verify_reset_token(token: str) -> str:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("scope") != "password_reset":
            raise JWTError("Invalid scope")
        return payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

class SignUpRequest(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    password: str

class SignUpResponse(BaseModel):
    id: int
    email: EmailStr
    name: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

def send_reset_email_background(email: str, reset_token: str):
    reset_link = f"{os.getenv('LEAFIFY_WEB_BASE', 'http://localhost:5173')}/reset-password?token={reset_token}"
    # For now, print to logs. Integrate SMTP later via env vars.
    print(f"[Leafify] Password reset for {email}: {reset_link}")

@router.post("/signup", response_model=SignUpResponse)
def signup(req: SignUpRequest, session: Session = Depends(get_session)):
    existing = session.exec(select(User).where(User.email == req.email.lower())).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=req.email.lower(),
        name=req.name,
        password_hash=hash_password(req.password),
        is_active=True,
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return SignUpResponse(id=user.id, email=user.email, name=user.name)

@router.post("/token", response_model=TokenResponse)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == form_data.username.lower())).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    token = create_access_token(subject=str(user.id))
    return TokenResponse(access_token=token)

def get_current_user(token: str = Depends(oauth2_scheme), session: Session = Depends(get_session)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        sub: str = payload.get("sub")
        if sub is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = session.get(User, int(sub))
    if user is None or not user.is_active:
        raise credentials_exception
    return user

@router.post("/forgot")
def forgot_password(req: ForgotPasswordRequest, background: BackgroundTasks, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == req.email.lower())).first()
    if not user:
        # Do not reveal whether email exists
        return {"message": "If the email exists, a reset link has been sent."}
    token = create_reset_token(user.email)
    background.add_task(send_reset_email_background, user.email, token)
    return {"message": "If the email exists, a reset link has been sent."}

@router.post("/reset")
def reset_password(req: ResetPasswordRequest, session: Session = Depends(get_session)):
    email = verify_reset_token(req.token)
    user = session.exec(select(User).where(User.email == email.lower())).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid reset token")
    user.password_hash = hash_password(req.new_password)
    session.add(user)
    session.commit()
    return {"message": "Password reset successful"}

