
import os
import cloudinary
import cloudinary.uploader

from pathlib import Path
from dotenv import load_dotenv

# Load backend environment variables
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)


def upload_image(file, folder="vistara/hotels"):
    """Upload an image to Cloudinary."""

    if not all([
        os.getenv("CLOUDINARY_CLOUD_NAME"),
        os.getenv("CLOUDINARY_API_KEY"),
        os.getenv("CLOUDINARY_API_SECRET")
    ]):
        raise ValueError("Cloudinary credentials are missing.")

    result = cloudinary.uploader.upload(
        file,
        folder=folder,
        resource_type="image"
    )

    return {
        "url": result["secure_url"],
        "public_id": result["public_id"]
    }


def delete_image(public_id):
    """Delete an image from Cloudinary."""

    return cloudinary.uploader.destroy(
        public_id,
        resource_type="image"
    )
