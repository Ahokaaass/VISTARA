
from pydantic import BaseModel, Field
from datetime import datetime


# Create Booking Schema
class BookingCreate(BaseModel):
    hotel_id: int = Field(..., gt=0)
    room_id: int = Field(..., gt=0)
    check_in: datetime
    check_out: datetime
    guests: int = Field(..., gt=0)
    
    total_amount: float = Field(..., gt=0)



# Booking Response Schema
class BookingResponse(BaseModel):
    id: int
    user_id: int
    hotel_id: int
    room_id: int
    check_in: datetime
    check_out: datetime
    guests: int
    total_amount: float
    booking_status: str

    # Additional hotel and room information
    hotel_name: str | None = None
    room_type: str | None = None

    class Config:
        from_attributes = True

