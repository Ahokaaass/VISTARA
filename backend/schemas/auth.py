
from pydantic import BaseModel, EmailStr, Field


# User Registration Schema
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=15)
    password: str = Field(..., min_length=8, max_length=128)
    role: str = Field(default="customer")

    # Hotel Owner Business Details
    company_name: str | None = Field(default=None, max_length=150)
    business_email: EmailStr | None = None
    business_phone: str | None = Field(default=None, max_length=15)
    business_address: str | None = Field(default=None, max_length=255)


# Login Schema
class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str


# User Response Schema
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    role: str
    is_active: bool

    class Config:
        from_attributes = True

# Forgot Password Schema
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


# Reset Password Schema
class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=128)
