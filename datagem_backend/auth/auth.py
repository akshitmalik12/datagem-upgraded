import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import random
import string
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request, Response
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from utils.rate_limiter import enforce_rate_limit

# We use absolute imports (starting from the root)
from database import crud, database, models as db_models
from auth import models as auth_models
from auth import security
from auth.security import get_current_active_user, get_current_user, get_current_admin_user
from database.models import User

router = APIRouter()

def is_admin_email(email: str) -> bool:
    if not email:
        return False
    admin_emails = [
        e.strip().lower() 
        for e in os.getenv("ADMIN_EMAILS", "aakshitmalik@gmail.com,akshitmalik1203@gmail.com").split(",") 
        if e.strip()
    ]
    return email.lower().strip() in admin_emails

@router.post("/signup", response_model=auth_models.UserInDB)
def create_new_user(
    user: auth_models.UserCreate, 
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(database.get_db)
):
    """Create a new user account with rate limiting and automated email verification dispatch."""
    enforce_rate_limit(request, "auth_signup", max_requests=5, window_seconds=900)
    clean_email = user.email.strip().lower()
    db_user = crud.get_user_by_email(db, email=clean_email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    
    # We scramble the password here, *before* sending it to crud.py
    hashed_password = security.get_password_hash(user.password)
    # Assign tier and role: promote primary owner/admins to enterprise tier and admin role automatically
    is_admin = is_admin_email(clean_email)
    initial_tier = "enterprise" if is_admin else "free"
    initial_role = "admin" if is_admin else "user"

    db_user = db_models.User(
        email=clean_email,
        hashed_password=hashed_password,
        full_name=user.full_name,
        tier=initial_tier,
        role=initial_role,
        is_verified=True if is_admin else False
    )
    
    created_user = crud.create_user(db=db, user=db_user)
    
    # Generate 6-digit email verification OTP
    verification_otp = ''.join(random.choices(string.digits, k=6))
    expires_at = datetime.utcnow() + timedelta(minutes=15)
    
    db_verification = db_models.EmailVerification(
        email=clean_email,
        otp=verification_otp,
        expires_at=expires_at
    )
    db.add(db_verification)
    db.commit()

    # Dispatch non-blocking Welcome & Verification Email via Resend in background task
    try:
        from utils.email_utils import send_email_verification, send_welcome_email
        background_tasks.add_task(
            send_email_verification, 
            user_email=created_user.email, 
            otp_code=verification_otp
        )
        background_tasks.add_task(
            send_welcome_email, 
            user_email=created_user.email, 
            user_name=created_user.full_name or "Operator"
        )
    except Exception as e:
        print(f"⚠️ Error scheduling background email dispatch: {e}")
    
    return created_user


@router.post("/verify-email")
def verify_email_endpoint(
    payload: auth_models.VerifyEmailRequest,
    req: Request,
    db: Session = Depends(database.get_db)
):
    """Verifies a user's email address using the 6-digit OTP code."""
    enforce_rate_limit(req, "auth_verify_email", max_requests=6, window_seconds=900)
    from sqlalchemy import func
    clean_email = payload.email.strip().lower()
    clean_otp = payload.otp.strip()

    record = db.query(db_models.EmailVerification).filter(
        func.lower(func.trim(db_models.EmailVerification.email)) == clean_email,
        db_models.EmailVerification.otp == clean_otp,
        db_models.EmailVerification.expires_at > datetime.utcnow()
    ).first()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Invalid or expired verification code. Please request a new code."
        )

    user = crud.get_user_by_email(db, email=clean_email)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User account not found")

    user.is_verified = True
    db.delete(record)
    db.commit()

    return {"success": True, "message": "Email address verified successfully. You can now access your workspace."}


@router.post("/resend-verification")
def resend_verification_endpoint(
    payload: auth_models.ResendVerificationRequest,
    req: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(database.get_db)
):
    """Resends a fresh 6-digit email verification OTP."""
    enforce_rate_limit(req, "auth_resend_verification", max_requests=3, window_seconds=900)
    clean_email = payload.email.strip().lower()
    user = crud.get_user_by_email(db, email=clean_email)
    if not user:
        raise HTTPException(status_code=404, detail="No account registered with this email.")

    if getattr(user, "is_verified", False):
        return {"success": True, "message": "Your email is already verified. You can log in directly."}

    # Generate fresh OTP
    verification_otp = ''.join(random.choices(string.digits, k=6))
    expires_at = datetime.utcnow() + timedelta(minutes=15)
    
    db_verification = db_models.EmailVerification(
        email=clean_email,
        otp=verification_otp,
        expires_at=expires_at
    )
    db.add(db_verification)
    db.commit()

    try:
        from utils.email_utils import send_email_verification
        background_tasks.add_task(
            send_email_verification, 
            user_email=clean_email, 
            otp_code=verification_otp
        )
    except Exception as e:
        print(f"⚠️ Error scheduling verification resend: {e}")

    return {"success": True, "message": "Verification code resent to your email address."}


@router.post("/token", response_model=auth_models.Token)
async def login_for_access_token(
    request: Request,
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(), 
    db: Session = Depends(database.get_db)
):
    """Log in a user, set secure HttpOnly cookie, and return access token."""
    enforce_rate_limit(request, "auth_login", max_requests=10, window_seconds=60)
    user = crud.get_user_by_email(db, email=form_data.username) # username is the email
    
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Ensure primary admin accounts are always enterprise tier upon successful login
    if is_admin_email(user.email) and user.tier != "enterprise":
        user.tier = "enterprise"
        db.commit()

    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )

    # Set secure HttpOnly cookie to keep tokens out of localStorage
    response.set_cookie(
        key="datagem_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=60 * 60 * 24 * 7,
        path="/"
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/login", response_model=auth_models.Token)
async def login_json(
    credentials: auth_models.UserLogin, 
    request: Request, 
    response: Response,
    db: Session = Depends(database.get_db)
):
    """Log in a user via JSON body, set secure HttpOnly cookie, and return access token."""
    enforce_rate_limit(request, "auth_login", max_requests=10, window_seconds=60)
    user = crud.get_user_by_email(db, email=credentials.email)
    
    if not user or not security.verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Ensure primary admin accounts are always enterprise tier upon successful login
    if is_admin_email(user.email) and user.tier != "enterprise":
        user.tier = "enterprise"
        db.commit()

    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )

    # Set secure HttpOnly cookie to keep tokens out of localStorage
    response.set_cookie(
        key="datagem_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=60 * 60 * 24 * 7,
        path="/"
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
async def logout_endpoint(response: Response):
    """Clears the HttpOnly authentication session cookie."""
    response.delete_cookie(
        key="datagem_token",
        path="/",
        secure=True,
        samesite="none"
    )
    return {"success": True, "message": "Successfully logged out"}


@router.get("/me", response_model=auth_models.UserInDB)
async def read_users_me(
    current_user: db_models.User = Depends(security.get_current_active_user),
):
    """Test endpoint to check if a user's token is valid."""
    return current_user

import random
from datetime import datetime, timezone
import string

@router.post("/forgot-password")
def forgot_password(
    request_data: auth_models.ForgotPasswordRequest,
    req: Request,
    db: Session = Depends(database.get_db)
):
    """Generates and emails a 6-digit password reset OTP with anti-flooding rate limiting."""
    enforce_rate_limit(req, "auth_forgot_password", max_requests=3, window_seconds=900)
    clean_email = request_data.email.strip().lower()
    user = crud.get_user_by_email(db, email=clean_email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account registered with this email address. Please check your spelling or sign up."
        )
        
    # Generate 6-digit OTP
    otp = ''.join(random.choices(string.digits, k=6))
    
    # Store OTP (expires in 15 minutes)
    expires_at = datetime.utcnow() + timedelta(minutes=15)
    db_reset = db_models.PasswordReset(email=clean_email, otp=otp, expires_at=expires_at)
    db.add(db_reset)
    db.commit()
    
    # Send OTP using our verified transactional email engine (Resend API)
    try:
        from utils.email_utils import send_password_reset_email
        sent = send_password_reset_email(clean_email, otp)
        if sent:
            print(f"✅ Successfully dispatched OTP verification email to {clean_email}")
        else:
            print(f"⚠️ Failed to send OTP email to {clean_email}")
    except Exception as e:
        print(f"⚠️ Failed to send OTP email: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send OTP email: {str(e)}"
        )
    
    return {"message": "Verification OTP sent successfully to your email."}

@router.post("/verify-otp")
def verify_otp(
    request_data: auth_models.VerifyOTPRequest,
    req: Request,
    db: Session = Depends(database.get_db)
):
    """Verifies a 6-digit OTP code with anti-brute-force rate limiting."""
    enforce_rate_limit(req, "auth_verify_otp", max_requests=5, window_seconds=900)
    from sqlalchemy import func
    clean_email = request_data.email.strip().lower()
    clean_otp = request_data.otp.strip()
    # Find active OTP
    reset_record = db.query(db_models.PasswordReset).filter(
        func.lower(func.trim(db_models.PasswordReset.email)) == clean_email,
        db_models.PasswordReset.otp == clean_otp,
        db_models.PasswordReset.expires_at > datetime.utcnow()
    ).first()
    
    if not reset_record:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP. Please request a new code.")
        
    return {"message": "OTP verified successfully"}

@router.post("/reset-password")
def reset_password(
    request_data: auth_models.ResetPasswordRequest,
    req: Request,
    db: Session = Depends(database.get_db)
):
    """Resets user password following successful OTP verification with rate limiting."""
    enforce_rate_limit(req, "auth_reset_password", max_requests=5, window_seconds=900)
    from sqlalchemy import func
    clean_email = request_data.email.strip().lower()
    clean_otp = request_data.otp.strip()
    # Find active OTP
    reset_record = db.query(db_models.PasswordReset).filter(
        func.lower(func.trim(db_models.PasswordReset.email)) == clean_email,
        db_models.PasswordReset.otp == clean_otp,
        db_models.PasswordReset.expires_at > datetime.utcnow()
    ).first()
    
    if not reset_record:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP. Please request a new code.")
        
    # Update password
    user = crud.get_user_by_email(db, email=clean_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.hashed_password = security.get_password_hash(request_data.new_password)
    
    # Delete the used OTP
    db.delete(reset_record)
    db.commit()
    
    return {"message": "Password has been reset successfully. You can now log in."}

@router.post("/set-tier")
async def set_user_tier(
    email: str,
    tier: str,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(database.get_db)
):
    valid_tiers = ["free", "pro", "operator", "enterprise"]
    if tier.lower() not in valid_tiers:
        raise HTTPException(status_code=400, detail=f"Invalid tier. Must be one of: {', '.join(valid_tiers)}")

    target_user = crud.get_user_by_email(db, email)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    target_user.tier = tier.lower()
    db.commit()
    return {"success": True, "message": f"User {email} updated to {tier.lower()} tier."}

@router.get("/users")
async def get_all_users(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(database.get_db)
):
    users = db.query(User).all()
    return [{
        "id": u.id,
        "email": u.email,
        "name": u.full_name,
        "tier": u.tier,
        "status": "Active" if getattr(u, "is_active", 1) else "Suspended",
        "storage": "0 MB"
    } for u in users]

@router.post("/suspend-user")
async def suspend_user(
    email: str,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(database.get_db)
):
    target_user = crud.get_user_by_email(db, email)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    target_user.is_active = 0
    db.commit()
    return {"success": True, "message": f"User {email} suspended."}

from pydantic import BaseModel
class PromptUpdate(BaseModel):
    system_prompt: str

@router.put("/me/prompt")
def update_system_prompt(payload: PromptUpdate, current_user: db_models.User = Depends(get_current_active_user), db: Session = Depends(database.get_db)):
    user = db.query(db_models.User).filter(db_models.User.id == current_user.id).first()
    if user:
        user.system_prompt = payload.system_prompt
        db.commit()
        return {"status": "success"}
    raise HTTPException(status_code=404)
