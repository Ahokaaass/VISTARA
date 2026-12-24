
from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime


class HotelCreate(BaseModel):
    hotel_name: str = Field(..., min_length=2, max_length=150)
    description: Optional[str] = None
    address: str = Field(..., min_length=5, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    country: str = Field(..., min_length=2, max_length=100)
    star_rating: float = Field(default=0.0, ge=0, le=5)
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = Field(default=None, max_length=15)


class HotelResponse(BaseModel):
    id: int
    owner_id: int
    hotel_name: str
    description: Optional[str] = None
    address: str
    city: str
    state: str
    country: str
    star_rating: float
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    approval_status: str
    created_at: datetime

    class Config:
        from_attributes = True



class HotelUpdate(BaseModel):

    hotel_name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    description: Optional[str] = None

    address: Optional[str] = Field(
        default=None,
        min_length=5,
        max_length=255
    )

    city: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    state: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    country: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    star_rating: Optional[float] = Field(
        default=None,
        ge=0,
        le=5
    )

    contact_email: Optional[EmailStr] = None

    contact_phone: Optional[str] = Field(
        default=None,
        max_length=15
    )
