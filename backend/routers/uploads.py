
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)
from sqlalchemy.orm import Session

from database import get_db
from models.hotel import Hotel
from models.hotel_owner import HotelOwner
from models.room import Room
from models.media import MediaAsset
from models.user import User

from routers.auth import get_current_user
from core.cloudinary import upload_image, delete_image

router = APIRouter(
    prefix="/uploads",
    tags=["Image Uploads"]
)

MAX_FILE_SIZE = 15 * 1024 * 1024

ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
]


@router.post("/")
def upload_media(
    hotel_id: int = Form(...),
    media_type: str = Form(...),
    room_id: int | None = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only hotel owners can upload images
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=403,
            detail="Only hotel owners can upload images."
        )

    # Validate media type
    if media_type not in ["hotel", "room", "panorama"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid media type."
        )

    # Validate file format
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    # Validate file size
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 15 MB."
        )

    # Find logged-in owner's profile
    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel owner profile not found."
        )

    # Verify hotel ownership
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id,
        Hotel.owner_id == owner.id
    ).first()

    if hotel is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found or does not belong to you."
        )

    # Room images must belong to a valid room
    room = None

    if media_type == "room" and room_id is None:
        raise HTTPException(
            status_code=400,
            detail="Room ID is required for room images."
        )

    if room_id is not None:
        room = db.query(Room).filter(
            Room.id == room_id,
            Room.hotel_id == hotel.id
        ).first()

        if room is None:
            raise HTTPException(
                status_code=404,
                detail="Room not found in this hotel."
            )

    # Upload to Cloudinary
    public_id = None

    try:
        folder = f"vistara/{media_type}s/{hotel.id}"

        result = upload_image(
            file.file,
            folder=folder
        )

        image_url = result["url"]
        public_id = result["public_id"]

        # Save image details in PostgreSQL
        new_media = MediaAsset(
            hotel_id=hotel.id,
            room_id=room.id if room else None,
            owner_id=owner.id,
            image_url=image_url,
            public_id=public_id,
            media_type=media_type
        )

        db.add(new_media)
        db.commit()
        db.refresh(new_media)

        return {
            "message": "Image uploaded successfully!",
            "id": new_media.id,
            "hotel_id": new_media.hotel_id,
            "room_id": new_media.room_id,
            "image_url": new_media.image_url,
            "public_id": new_media.public_id,
            "media_type": new_media.media_type
        }

    except Exception as e:
        db.rollback()

        # Remove Cloudinary image if database save fails
        if public_id:
            try:
                delete_image(public_id)
            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail="Image upload failed. Please try again."
        )

    finally:
        file.file.close()

# Add this endpoint at the bottom of routers/uploads.py

@router.delete("/{media_id}")
def delete_media(
    media_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=403,
            detail="Only hotel owners can delete images."
        )

    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel owner profile not found."
        )

    media = db.query(MediaAsset).filter(
        MediaAsset.id == media_id,
        MediaAsset.owner_id == owner.id
    ).first()

    if media is None:
        raise HTTPException(
            status_code=404,
            detail="Image not found or does not belong to you."
        )

    public_id = media.public_id

    # Delete database record first so it cannot appear in the dashboard.
    try:
        db.delete(media)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete image."
        )

    # Remove the corresponding Cloudinary image.
    try:
        delete_image(public_id)
    except Exception:
        # The database record is already removed.
        # A failed Cloudinary deletion can be cleaned up later.
        pass

    return {
        "message": "Image deleted successfully!"
    }


# Replace an existing hotel or room photograph
@router.put("/{media_id}")
def replace_media(
    media_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only hotel owners can replace images
    if current_user.role != "hotel_owner":
        raise HTTPException(
            status_code=403,
            detail="Only hotel owners can replace images."
        )

    # Validate image format
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    # Validate file size
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 15 MB."
        )

    # Find hotel owner
    owner = db.query(HotelOwner).filter(
        HotelOwner.user_id == current_user.id
    ).first()

    if owner is None:
        raise HTTPException(
            status_code=404,
            detail="Hotel owner profile not found."
        )

    # Find the existing photograph
    media = db.query(MediaAsset).filter(
        MediaAsset.id == media_id,
        MediaAsset.owner_id == owner.id
    ).first()

    if media is None:
        raise HTTPException(
            status_code=404,
            detail="Image not found or does not belong to you."
        )

    old_public_id = media.public_id
    new_public_id = None

    try:
        # Upload the replacement to Cloudinary
        folder = f"vistara/{media.media_type}s/{media.hotel_id}"

        result = upload_image(
            file.file,
            folder=folder
        )

        new_image_url = result["url"]
        new_public_id = result["public_id"]

        # Update the existing database record
        media.image_url = new_image_url
        media.public_id = new_public_id

        db.commit()
        db.refresh(media)

        # Delete old Cloudinary image after database update succeeds
        try:
            delete_image(old_public_id)
        except Exception:
            pass

        return {
            "message": "Photograph replaced successfully!",
            "id": media.id,
            "hotel_id": media.hotel_id,
            "room_id": media.room_id,
            "image_url": media.image_url,
            "public_id": media.public_id,
            "media_type": media.media_type
        }

    except Exception:
        db.rollback()

        # Clean up newly uploaded image if database update fails
        if new_public_id:
            try:
                delete_image(new_public_id)
            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail="Unable to replace photograph. Please try again."
        )

    finally:
        file.file.close()
