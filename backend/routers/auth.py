
import os
import secrets
import hashlib

from datetime import datetime, timedelta, timezone

from core.security import (
    create_access_token,
    create_refresh_token,
    verify_access_token,
    verify_refresh_token,
    hash_password,
    verify_password
)

from core.email_service import send_password_reset_email

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from models.hotel_owner import HotelOwner
from models.password_reset import PasswordReset

from schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

bearer_scheme = HTTPBearer()

RESET_TOKEN_EXPIRE_MINUTES = 15


# --------------------------------------------------
# HELPER: HASH RESET TOKEN
# --------------------------------------------------

def hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


# --------------------------------------------------
# USER REGISTRATION
# --------------------------------------------------

@router.post("/register", response_model=UserResponse, status_code=201)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email is already registered"
        )

    if user_data.role not in ["customer", "hotel_owner"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid role. Choose customer or hotel_owner."
        )

    if user_data.role == "hotel_owner":

        if not all([
            user_data.company_name,
            user_data.business_email,
            user_data.business_phone,
            user_data.business_address
        ]):
            raise HTTPException(
                status_code=400,
                detail="All company details are required for hotel owner registration."
            )

        existing_business_email = db.query(HotelOwner).filter(
            HotelOwner.business_email == user_data.business_email
        ).first()

        if existing_business_email:
            raise HTTPException(
                status_code=400,
                detail="Business email is already registered."
            )

    try:
        new_user = User(
            full_name=user_data.full_name,
            email=user_data.email,
            phone=user_data.phone,
            hashed_password=hash_password(user_data.password),
            role=user_data.role
        )

        db.add(new_user)
        db.flush()

        if user_data.role == "hotel_owner":

            new_owner = HotelOwner(
                user_id=new_user.id,
                company_name=user_data.company_name,
                business_email=user_data.business_email,
                business_phone=user_data.business_phone,
                business_address=user_data.business_address,
                approval_status="pending"
            )

            db.add(new_owner)

        db.commit()
        db.refresh(new_user)

        return new_user

    except Exception:
        db.rollback()
        raise


# --------------------------------------------------
# USER LOGIN WITH ROLE VALIDATION
# --------------------------------------------------

@router.post("/login")
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email, password or account type."
        )

    if user.role != user_data.role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid email, password or account type."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    token_data = {
        "sub": str(user.id),
        "role": user.role
    }

    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    return {
        "message": "Login successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role
    }


# --------------------------------------------------
# FORGOT PASSWORD
# --------------------------------------------------

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    generic_message = (
        "If an account exists with this email address, "
        "a password reset link will be sent."
    )

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    # Do not reveal whether an email is registered.
    if user is None or not user.is_active:
        return {"message": generic_message}

    # Invalidate previous unused reset tokens for this user.
    db.query(PasswordReset).filter(
        PasswordReset.user_id == user.id,
        PasswordReset.is_used == False
    ).update(
        {"is_used": True},
        synchronize_session=False
    )

    # Generate a secure random token.
    reset_token = secrets.token_urlsafe(32)

    # Store only the hashed token.
    token_hash = hash_reset_token(reset_token)

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=RESET_TOKEN_EXPIRE_MINUTES
    )

    reset_record = PasswordReset(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expires_at,
        is_used=False
    )

    db.add(reset_record)
    db.commit()

    # Send the original token through email.
    try:
        send_password_reset_email(
            recipient_email=user.email,
            reset_token=reset_token
        )

    except Exception:
        # Invalidate the token if email delivery fails.
        reset_record.is_used = True
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to send the password reset email. Please try again later."
        )

    return {"message": generic_message}


# --------------------------------------------------
# RESET PASSWORD
# --------------------------------------------------

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    # Hash the token received from the reset link.
    token_hash = hash_reset_token(request.token)

    reset_record = db.query(PasswordReset).filter(
        PasswordReset.token_hash == token_hash
    ).first()

    if reset_record is None or reset_record.is_used:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or already used password reset link."
        )

    now = datetime.now(timezone.utc)

    # Check token expiration.
    expires_at = reset_record.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        reset_record.is_used = True
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset link has expired. Please request a new one."
        )

    user = db.query(User).filter(
        User.id == reset_record.user_id
    ).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to reset password for this account."
        )

    # Update the password using the existing password hashing function.
    user.hashed_password = hash_password(request.new_password)

    # Mark the token as used.
    reset_record.is_used = True

    db.commit()

    return {
        "message": "Your password has been reset successfully. Please log in with your new password."
    }


# --------------------------------------------------
# RENEW ACCESS TOKEN
# --------------------------------------------------

@router.post("/refresh")
def refresh_access_token(
    refresh_token: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):

    payload = verify_refresh_token(refresh_token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token. Please log in again."
        )

    user_id = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token data"
        )

    user = db.query(User).filter(
        User.id == int(user_id)
    ).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )

    token_data = {
        "sub": str(user.id),
        "role": user.role
    }

    new_access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


# --------------------------------------------------
# GET CURRENT LOGGED-IN USER
# --------------------------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):

    token = credentials.credentials
    payload = verify_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user_id = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token data"
        )

    user = db.query(User).filter(
        User.id == int(user_id)
    ).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )

    return user


# --------------------------------------------------
# GET LOGGED-IN USER DETAILS
# --------------------------------------------------

@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role
    }
