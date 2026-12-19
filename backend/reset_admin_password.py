from database import SessionLocal
from models.user import User
from core.security import hash_password
import getpass

db = SessionLocal()

try:
    email = input("Enter admin email: ").strip().lower()
    user = db.query(User).filter(
        User.email == email,
        User.role == "admin"
    ).first()

    if user:
        new_password = getpass.getpass("Enter new admin password: ")
        user.hashed_password = hash_password(new_password)
        db.commit()
        print("Admin password updated successfully!")
    else:
        print("Admin account not found.")

finally:
    db.close()