import os
from pathlib import Path
from dotenv import load_dotenv

# Ensure local .env is loaded regardless of working directory
env_path = Path(__file__).resolve().parent.parent / '.env'
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from sqlalchemy.orm import Session
import bcrypt

# --- THIS IS THE FIX ---
# We changed `..database` to `database` to make it an absolute import
from database import crud, database, models as db_models
# --- END FIX ---

# =====================
# SECRET KEYS (from environment)
# =====================
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY environment variable is required. Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\"")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
# =====================

ADMIN_EMAILS = [
    e.strip().lower() 
    for e in os.getenv("ADMIN_EMAILS", "aakshitmalik@gmail.com,akshitmalik1203@gmail.com").split(",") 
    if e.strip()
]

# Setup for "scrambling" passwords
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)

# This tells FastAPI what "login door" to check for a key (auto_error=False to allow HttpOnly cookies)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token", auto_error=False)

class TokenData(BaseModel):
    """The 'data' we will hide inside our 'keys' (tokens)."""
    email: str | None = None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check if the typed-in password matches the scrambled one."""
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # Fallback to bcrypt directly if passlib fails
        password_bytes = plain_password.encode('utf-8')
        hashed_bytes = hashed_password.encode('utf-8')
        return bcrypt.checkpw(password_bytes, hashed_bytes)

def get_password_hash(password: str) -> str:
    """Turn a plain password into a scrambled (hashed) one with 12 rounds."""
    try:
        return pwd_context.hash(password)
    except Exception:
        # Fallback to bcrypt directly with 12 work rounds
        password_bytes = password.encode('utf-8')
        salt = bcrypt.gensalt(rounds=12)
        hashed = bcrypt.hashpw(password_bytes, salt)
        return hashed.decode('utf-8')

def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    """Create a new 'key' (JWT token) for a user."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(
    request: Request,
    db: Session = Depends(database.get_db),
    bearer_token: str | None = Depends(oauth2_scheme)
) -> db_models.User:
    """
    Checks token from secure HttpOnly cookie first, then falls back to Authorization Bearer header.
    Validates cryptographic signature, expiration, and user database existence.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # 1. Resolve token from HttpOnly cookies or Authorization header
    token = (
        request.cookies.get("datagem_token") 
        or request.cookies.get("access_token") 
        or bearer_token
    )
    
    if not token:
        raise credentials_exception

    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    
    user = crud.get_user_by_email(db, email=token_data.email)
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(
    current_user: db_models.User = Depends(get_current_user),
) -> db_models.User:
    """
    Validates that the authenticated user account is active.
    Rejects suspended, deactivated, or disabled accounts.
    """
    if hasattr(current_user, "is_active") and current_user.is_active is not None and not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact support."
        )
    return current_user

def is_admin(user: db_models.User) -> bool:
    if not user:
        return False
    email_clean = (user.email or "").strip().lower()
    role_clean = getattr(user, "role", "user") or "user"
    return email_clean in ADMIN_EMAILS or role_clean.lower() == "admin"

async def get_current_admin_user(
    current_user: db_models.User = Depends(get_current_active_user),
) -> db_models.User:
    """
    Role-Based Access Control (RBAC) dependency for Super-Admin routes.
    Rejects unauthorized, non-admin accounts with 403 Forbidden.
    """
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Super-admin access strictly required"
        )
    return current_user
