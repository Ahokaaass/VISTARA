
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.room import Room
from models.hotel import Hotel
from models.hotel_owner import HotelOwner
from models.user import User
from schemas.room import RoomCreate, RoomResponse
from routers.auth import get_current_user

router = APIRouter(
    prefix="/rooms",
    tags=["Rooms"]
)


# Get all available rooms for a particular hotel
@router.get("/hotel/{hotel_id}")
def get_hotel_rooms(
    hotel_id: int,
    db: Session = Depends(get_db)
):
    rooms = db.query(Room).filter(
        Room.hotel_id == hotel_id,
        Room.is_available == True
    ).order_by(Room.id).all()

    if not rooms:
        raise HTTPException(
            status_code=404,
            detail="No available rooms found for this hotel"
        )

    return [
        {
            "id": room.id,
            "hotel_id": room.hotel_id,
            "name": room.room_type,
            "description": room.description,
            "price": room.price_per_night,
            "capacity": room.capacity,
            "total_rooms": room.total_rooms,
            "is_available": room.is_available
        }
        for room in rooms
    ]


# Add a room to an owner's approved hotel
@router.post(
    "/",
    response_model=RoomResponse,
    status_code=status.HTTP_201_CREATED
)
def create_room(
    room_data: RoomCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=403,
            detail="Only hotel owners can add rooms."
        )

    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel owner profile not found."
        )

    hotel = db.query(Hotel).filter(
        Hotel.id == room_data.hotel_id,
        Hotel.owner_id == owner.id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found or does not belong to you."
        )

    if hotel.approval_status != "approved":
        raise HTTPException(
            status_code=400,
            detail="You can add rooms only after your hotel is approved."
        )

    try:
        new_room = Room(
            hotel_id=hotel.id,
            room_type=room_data.room_type,
            description=room_data.description,
            price_per_night=room_data.price_per_night,
            capacity=room_data.capacity,
            total_rooms=room_data.total_rooms,
            is_available=room_data.is_available
        )

        db.add(new_room)
        db.commit()
        db.refresh(new_room)

        return new_room

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to add room. Please try again."
        )


# Get all rooms belonging to the logged-in hotel owner
@router.get(
    "/my-rooms",
    response_model=list[RoomResponse]
)
def get_my_rooms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=403,
            detail="Only hotel owners can view their rooms."
        )

    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel owner profile not found."
        )

    rooms = (
        db.query(Room)
        .join(Hotel, Room.hotel_id == Hotel.id)
        .filter(Hotel.owner_id == owner.id)
        .order_by(Room.id.desc())
        .all()
    )

    return rooms
