from routers.bookings import router as bookings_router
from routers.rooms import router as rooms_router
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from routers.auth import router as auth_router
from routers.reviews import router as reviews_router
from routers.hotels import router as hotels_router
from routers.admin import router as admin_router
from routers.uploads import router as uploads_router
from models.password_reset import PasswordReset

from database import Base, engine
from models import (
    User,
    HotelOwner,
    Hotel,
    Room,
    Booking,
    Review,
   MediaAsset
)

# Create all database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VISTARA API",
    description="Backend API for the VISTARA Hotel Exploration and Booking System",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(bookings_router)
app.include_router(rooms_router)
app.include_router(reviews_router)
app.include_router(hotels_router)
app.include_router(admin_router)
app.include_router(uploads_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to VISTARA API!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
