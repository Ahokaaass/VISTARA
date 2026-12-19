
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from database import Base


class HotelOwner(Base):
    __tablename__ = "hotel_owners"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    company_name = Column(String(150), nullable=False)

    business_email = Column(String(150), nullable=False)

    business_phone = Column(String(15), nullable=False)

    business_address = Column(String(255), nullable=False)

    approval_status = Column(
        String(20),
        default="pending",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
