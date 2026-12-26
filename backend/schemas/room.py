from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class RoomCreate(BaseModel):
    hotel_id: int
    room_type: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = None
    price_per_night: float = Field(..., gt=0)
    capacity: int = Field(..., gt=0)
    total_rooms: int = Field(default=1, gt=0)
    is_available: bool = True


class RoomImageResponse(BaseModel):
    id: int
    image_url: str
    media_type: str
    room_id: Optional[int] = None

    class Config:
        from_attributes = True


class RoomResponse(BaseModel):
    id: int
    hotel_id: int
    room_type: str
    description: Optional[str] = None
    price_per_night: float
    capacity: int
    total_rooms: int
    is_available: bool
    created_at: datetime

    images: list[RoomImageResponse] = Field(default_factory=list)

    class Config:
        from_attributes = True
