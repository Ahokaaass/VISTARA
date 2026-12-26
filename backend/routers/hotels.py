
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.hotel import Hotel
from models.hotel_owner import HotelOwner
from models.user import User
from models.room import Room
from models.booking import Booking
from models.review import Review
from schemas.hotel import HotelCreate, HotelResponse, HotelUpdate
from routers.auth import get_current_user
from models.media import MediaAsset

router = APIRouter(
    prefix="/hotels",
    tags=["Hotels"]
)


# Register a new hotel
@router.post("/", response_model=HotelResponse, status_code=201)
def create_hotel(
    hotel_data: HotelCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only hotel owners can register hotels
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only hotel owners can register hotels."
        )

    # Find the hotel owner profile
    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel owner profile not found."
        )


    try:
        new_hotel = Hotel(
            owner_id=owner.id,
            hotel_name=hotel_data.hotel_name,
            description=hotel_data.description,
            address=hotel_data.address,
            city=hotel_data.city,
            state=hotel_data.state,
            country=hotel_data.country,
            star_rating=hotel_data.star_rating,
            contact_email=hotel_data.contact_email,
            contact_phone=hotel_data.contact_phone,
            approval_status="pending"
        )

        db.add(new_hotel)
        db.commit()
        db.refresh(new_hotel)

        return new_hotel

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register hotel. Please try again."
        )


# Get hotels belonging to the logged-in owner
@router.get("/my-hotels", response_model=list[HotelResponse])
def get_my_hotels(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only hotel owners can view their hotels."
        )

    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel owner profile not found."
        )

    hotels = db.query(Hotel).filter(
        Hotel.owner_id == owner.id
    ).order_by(Hotel.created_at.desc()).all()

    return hotels


# Get public hotel details with uploaded images
@router.get("/{hotel_id}/details")
def get_hotel_details(
    hotel_id: int,
    db: Session = Depends(get_db)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id,
        Hotel.approval_status == "approved"
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found or not approved."
        )

    # Fetch hotel gallery images from PostgreSQL
    media = db.query(MediaAsset).filter(
        MediaAsset.hotel_id == hotel_id,
        MediaAsset.media_type == "hotel",
        MediaAsset.room_id.is_(None)
    ).order_by(MediaAsset.created_at.asc()).all()

    return {
        "id": hotel.id,
        "name": hotel.hotel_name,
        "description": hotel.description,
        "address": hotel.address,
        "city": hotel.city,
        "state": hotel.state,
        "country": hotel.country,
        "location": f"{hotel.city}, {hotel.state}, {hotel.country}",
        "rating": hotel.star_rating,
        "approval_status": hotel.approval_status,
        "images": [
            {
                "id": item.id,
                "image_url": item.image_url,
                "media_type": item.media_type
            }
            for item in media
        ]
    }


# Update an existing hotel
@router.put("/{hotel_id}", response_model=HotelResponse)
def update_hotel(
    hotel_id: int,
    hotel_data: HotelUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only hotel owners can update hotels
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only hotel owners can update hotels."
        )

    # Find the logged-in owner's profile
    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel owner profile not found."
        )

    # Find the hotel belonging to this owner
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id,
        Hotel.owner_id == owner.id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel not found."
        )

    # Get only the fields supplied by the user
    update_data = hotel_data.model_dump(exclude_unset=True)

    # Prevent null values in mandatory database columns
    required_fields = [
        "hotel_name",
        "address",
        "city",
        "state",
        "country"
    ]

    for field in required_fields:
        if field in update_data and update_data[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be empty."
            )

    try:
        # Update only the supplied fields
        for field, value in update_data.items():
            setattr(hotel, field, value)

        db.commit()
        db.refresh(hotel)

        return hotel

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update hotel. Please try again."
        )


# Delete an existing hotel
@router.delete("/{hotel_id}")
def delete_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only hotel owners can delete hotels
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only hotel owners can delete hotels."
        )

    # Find the hotel owner's profile
    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel owner profile not found."
        )

    # Find the hotel belonging to this owner
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id,
        Hotel.owner_id == owner.id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel not found."
        )

    # Check whether the hotel has existing bookings
    existing_booking = db.query(Booking).filter(
        Booking.hotel_id == hotel_id
    ).first()

    if existing_booking:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This hotel has booking records and cannot be deleted."
        )

    # Protect existing customer reviews
    existing_review = db.query(Review).filter(
        Review.hotel_id == hotel_id
    ).first()

    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This hotel has customer reviews and cannot be deleted."
        )

    # Check whether rooms are still registered
    existing_room = db.query(Room).filter(
        Room.hotel_id == hotel_id
    ).first()

    if existing_room:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Please remove the hotel's rooms before deleting it."
        )

    try:
        db.delete(hotel)
        db.commit()

        return {
            "message": "Hotel deleted successfully.",
            "hotel_id": hotel_id
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete hotel."
        )
