
from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, Boolean, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)

    hotel_id = Column(
        Integer,
        ForeignKey("hotels.id"),
        nullable=False
    )

    room_type = Column(String(100), nullable=False)

    description = Column(Text, nullable=True)

    price_per_night = Column(Float, nullable=False)

    capacity = Column(Integer, nullable=False)

    total_rooms = Column(Integer, default=1)

    is_available = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    images = relationship(
    "MediaAsset",
    back_populates="room"
)
