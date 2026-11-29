
from getpass import getpass
from datetime import datetime, timezone

from app.database.connection import db
from app.services.security import hash_password


def create_admin():
    print("=== CivicSense Admin Setup ===")

    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password (minimum 8 characters): ")
    confirm_password = getpass("Confirm password: ")

    if len(name) < 2:
        print("Name must contain at least 2 characters.")
        return

    if len(password) < 8 or len(password) > 72:
        print("Password must contain 8 to 72 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    existing_user = db.users.find_one({"email": email})

    if existing_user:
        print("An account with this email already exists.")
        return

    admin_data = {
        "name": name,
        "email": email,
        "password": hash_password(password),
        "role": "admin",
        "created_at": datetime.now(timezone.utc)
    }

    result = db.users.insert_one(admin_data)

    print("Admin account created successfully!")
    print("Admin ID:", result.inserted_id)


if __name__ == "__main__":
    create_admin()
