
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime,
    Float
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class Hotel(Base):
    __tablename__ = "hotels"

    id = Column(Integer, primary_key=True, index=True)

    owner_id = Column(
        Integer,
        ForeignKey("hotel_owners.id"),
        nullable=False
    )

    hotel_name = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    address = Column(String(255), nullable=False)

    city = Column(String(100), nullable=False)

    state = Column(String(100), nullable=False)

    country = Column(String(100), nullable=False)

    star_rating = Column(Float, default=0.0)

    contact_email = Column(String(150), nullable=True)

    contact_phone = Column(String(15), nullable=True)

    approval_status = Column(
        String(20),
        default="pending",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # Relationship with uploaded images and media
    images = relationship(
        "MediaAsset",
        back_populates="hotel",
        lazy="selectin"
    )
