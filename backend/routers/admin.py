
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.hotel import Hotel
from models.user import User
from routers.auth import get_current_user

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

    if hotel.approval_status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending hotels can be approved."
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
