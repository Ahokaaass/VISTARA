
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.booking import Booking
from models.room import Room
from models.hotel import Hotel
from models.user import User
from routers.auth import get_current_user
from schemas.booking import BookingCreate, BookingResponse

router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


@router.post("/", response_model=BookingResponse, status_code=201)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can make bookings"
        )

    if booking_data.check_in <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Check-in date must be in the future"
        )

    if booking_data.check_out <= booking_data.check_in:
        raise HTTPException(
            status_code=400,
            detail="Check-out must be after check-in"
        )

    room = db.query(Room).filter(
        Room.id == booking_data.room_id,
        Room.hotel_id == booking_data.hotel_id
    ).first()

    if not room:
        raise HTTPException(
            status_code=404,
            detail="Room not found for this hotel"
        )

    if not room.is_available:
        raise HTTPException(
            status_code=400,
            detail="This room is currently unavailable"
        )

    if booking_data.guests > room.capacity:
        raise HTTPException(
            status_code=400,
            detail=f"This room can accommodate only {room.capacity} guests"
        )

    hotel = db.query(Hotel).filter(
        Hotel.id == booking_data.hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    nights = (booking_data.check_out.date() - booking_data.check_in.date()).days

    total_amount = nights * room.price_per_night

    new_booking = Booking(
        user_id=current_user.id,
        hotel_id=room.hotel_id,
        room_id=room.id,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        guests=booking_data.guests,
        total_amount=total_amount,
        booking_status="pending"
    )

    try:
        db.add(new_booking)
        db.commit()
        db.refresh(new_booking)
        return new_booking
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create booking"
        )



@router.get("/", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = (
        db.query(Booking, Hotel.hotel_name, Room.room_type)
        .join(Hotel, Booking.hotel_id == Hotel.id)
        .join(Room, Booking.room_id == Room.id)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    result = []

    for booking, hotel_name, room_type in bookings:
        result.append({
            "id": booking.id,
            "user_id": booking.user_id,
            "hotel_id": booking.hotel_id,
            "room_id": booking.room_id,
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "guests": booking.guests,
            "total_amount": booking.total_amount,
            "booking_status": booking.booking_status,
            "hotel_name": hotel_name,
            "room_type": room_type
        })

    return result


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking_details(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = (
        db.query(Booking, Hotel.hotel_name, Room.room_type)
        .join(Hotel, Booking.hotel_id == Hotel.id)
        .join(Room, Booking.room_id == Room.id)
        .filter(
            Booking.id == booking_id,
            Booking.user_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    booking_record, hotel_name, room_type = booking

    return {
        "id": booking_record.id,
        "user_id": booking_record.user_id,
        "hotel_id": booking_record.hotel_id,
        "room_id": booking_record.room_id,
        "check_in": booking_record.check_in,
        "check_out": booking_record.check_out,
        "guests": booking_record.guests,
        "total_amount": booking_record.total_amount,
        "booking_status": booking_record.booking_status,
        "hotel_name": hotel_name,
        "room_type": room_type
    }
