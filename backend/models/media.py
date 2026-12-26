
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class MediaAsset(Base):
    __tablename__ = "media_assets"

    id = Column(Integer, primary_key=True, index=True)

    hotel_id = Column(
        Integer,
        ForeignKey("hotels.id"),
        nullable=False
    )

    room_id = Column(
        Integer,
        ForeignKey("rooms.id"),
        nullable=True
    )

    owner_id = Column(
        Integer,
        ForeignKey("hotel_owners.id"),
        nullable=False
    )

    image_url = Column(String(1000), nullable=False)

    public_id = Column(String(255), nullable=False, unique=True)

    media_type = Column(
        String(30),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    hotel = relationship(
        "Hotel",
        back_populates="images"
    )

room = relationship(
    "Room",
    back_populates="images"
)
