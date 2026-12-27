
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.hotel import Hotel
from models.user import User
from routers.auth import get_current_user
from fastapi import APIRouter, Depends, HTTPException, status, Query
from models.media import MediaAsset
from models.room import Room

router = APIRouter(
    prefix="/admin",
    tags=["Administrator"]
)


# Check administrator access
def get_admin_user(
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can perform this action."
        )

    return current_user

# View hotels by approval status
@router.get("/hotels")
def get_admin_hotels(
    approval_status: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    valid_statuses = ["pending", "approved", "rejected"]

    query = db.query(Hotel)

    if approval_status:
        if approval_status not in valid_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid hotel approval status."
            )

        query = query.filter(
            Hotel.approval_status == approval_status
        )

    hotels = query.order_by(
        Hotel.created_at.desc()
    ).all()

    result = []

    for hotel in hotels:

        hotel_images = db.query(MediaAsset).filter(
            MediaAsset.hotel_id == hotel.id,
            MediaAsset.media_type == "hotel",
            MediaAsset.room_id.is_(None)
        ).order_by(MediaAsset.created_at.asc()).all()

        result.append({
            "id": hotel.id,
            "owner_id": hotel.owner_id,
            "hotel_name": hotel.hotel_name,
            "description": hotel.description,
            "address": hotel.address,
            "city": hotel.city,
            "state": hotel.state,
            "country": hotel.country,
            "star_rating": hotel.star_rating,
            "contact_email": hotel.contact_email,
            "contact_phone": hotel.contact_phone,
            "approval_status": hotel.approval_status,
            "created_at": hotel.created_at,

            "images": [
                {
                    "id": image.id,
                    "image_url": image.image_url,
                    "media_type": image.media_type
                }
                for image in hotel_images
            ]
        })

    return result

# View complete hotel information
@router.get("/hotels/{hotel_id}/details")
def get_admin_hotel_details(
    hotel_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found."
        )

    hotel_images = db.query(MediaAsset).filter(
        MediaAsset.hotel_id == hotel_id,
        MediaAsset.media_type == "hotel",
        MediaAsset.room_id.is_(None)
    ).all()

    rooms = db.query(Room).filter(
        Room.hotel_id == hotel_id
    ).order_by(Room.id).all()

    room_details = []

    for room in rooms:

        room_images = db.query(MediaAsset).filter(
            MediaAsset.room_id == room.id,
            MediaAsset.media_type == "room"
        ).all()

        room_details.append({
            "id": room.id,
            "room_type": room.room_type,
            "description": room.description,
            "price_per_night": room.price_per_night,
            "capacity": room.capacity,
            "total_rooms": room.total_rooms,
            "is_available": room.is_available,

            "images": [
                {
                    "id": image.id,
                    "image_url": image.image_url
                }
                for image in room_images
            ]
        })

    return {
        "id": hotel.id,
        "owner_id": hotel.owner_id,
        "hotel_name": hotel.hotel_name,
        "description": hotel.description,
        "address": hotel.address,
        "city": hotel.city,
        "state": hotel.state,
        "country": hotel.country,
        "star_rating": hotel.star_rating,
        "contact_email": hotel.contact_email,
        "contact_phone": hotel.contact_phone,
        "approval_status": hotel.approval_status,

        "images": [
            {
                "id": image.id,
                "image_url": image.image_url
            }
            for image in hotel_images
        ],

        "rooms": room_details
    }

# View all pending hotels
@router.get("/hotels/pending")
def get_pending_hotels(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    hotels = db.query(Hotel).filter(
        Hotel.approval_status == "pending"
    ).order_by(Hotel.created_at.desc()).all()

    return hotels


# Approve a hotel
@router.put("/hotels/{hotel_id}/approve")
def approve_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel not found."
        )

    if hotel.approval_status not in ["pending", "rejected"]:
        raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Only pending or rejected hotels can be approved."
    )

    hotel.approval_status = "approved"

    db.commit()
    db.refresh(hotel)

    return {
        "message": "Hotel approved successfully.",
        "hotel_id": hotel.id,
        "hotel_name": hotel.hotel_name,
        "approval_status": hotel.approval_status
    }


# Reject a hotel
@router.put("/hotels/{hotel_id}/reject")
def reject_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel not found."
        )

    if hotel.approval_status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending hotels can be rejected."
        )

    hotel.approval_status = "rejected"

    db.commit()
    db.refresh(hotel)

    return {
        "message": "Hotel rejected.",
        "hotel_id": hotel.id,
        "hotel_name": hotel.hotel_name,
        "approval_status": hotel.approval_status
    }



# Get administrator dashboard statistics
@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    from models.hotel_owner import HotelOwner

    total_hotels = db.query(Hotel).count()

    pending_hotels = db.query(Hotel).filter(
        Hotel.approval_status == "pending"
    ).count()

    approved_hotels = db.query(Hotel).filter(
        Hotel.approval_status == "approved"
    ).count()

    rejected_hotels = db.query(Hotel).filter(
        Hotel.approval_status == "rejected"
    ).count()

    total_users = db.query(User).count()

    return {
        "total_hotels": total_hotels,
        "pending_hotels": pending_hotels,
        "approved_hotels": approved_hotels,
        "rejected_hotels": rejected_hotels,
        "total_users": total_users
    }
