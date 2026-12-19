from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.review import Review
from models.hotel import Hotel
from models.user import User
from schemas.review import ReviewCreate, ReviewResponse
from routers.auth import get_current_user

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)


# Submit a hotel review
@router.post("/", response_model=ReviewResponse, status_code=201)
def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can submit reviews"
        )

    hotel = db.query(Hotel).filter(
        Hotel.id == review_data.hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    new_review = Review(
        user_id=current_user.id,
        hotel_id=review_data.hotel_id,
        rating=review_data.rating,
        comment=review_data.comment
    )

    try:
        db.add(new_review)
        db.commit()
        db.refresh(new_review)
        return new_review

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to submit review"
        )


# View reviews for a hotel
@router.get("/hotel/{hotel_id}", response_model=list[ReviewResponse])
def get_hotel_reviews(
    hotel_id: int,
    db: Session = Depends(get_db)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    return db.query(Review).filter(
        Review.hotel_id == hotel_id
    ).order_by(Review.created_at.desc()).all()


# View reviews submitted by the logged-in customer
@router.get("/my-reviews", response_model=list[ReviewResponse])
def get_my_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Review).filter(
        Review.user_id == current_user.id
    ).order_by(Review.created_at.desc()).all()