from database import SessionLocal
from models.user import User
from core.security import hash_password

db = SessionLocal()

try:
    email = input("Enter admin email: ").strip().lower()
    full_name = input("Enter admin name: ").strip()
    password = input("Enter admin password: ")

    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        print("An account with this email already exists.")
    else:
        admin = User(
            full_name=full_name,
            email=email,
            hashed_password=hash_password(password),
            role="admin",
            is_active=True
        )

        db.add(admin)
        db.commit()

        print("Administrator account created successfully!")

finally:
    db.close()