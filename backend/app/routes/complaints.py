from PIL import Image, UnidentifiedImageError
from io import BytesIO
import os
from datetime import datetime, timezone
from typing import Optional

import cloudinary
import cloudinary.uploader
from bson import ObjectId
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)

from app.database.connection import db
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/complaints",
    tags=["Complaints"]
)
def validate_image_content(image_bytes: bytes):
    """Verify that uploaded content is a valid supported image."""

    try:
        image = Image.open(BytesIO(image_bytes))

        if image.format not in {"JPEG", "PNG", "WEBP"}:
            raise HTTPException(
                status_code=415,
                detail="Only JPG, PNG, and WEBP images are allowed."
            )

        image.verify()

    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid image."
        )
MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_CATEGORIES = {
    "Road Damage",
    "Garbage",
    "Water Leakage",
    "Streetlights",
    "Other",
}


def configure_cloudinary():
    """Load Cloudinary credentials from backend/.env."""
    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
    api_key = os.getenv("CLOUDINARY_API_KEY")
    api_secret = os.getenv("CLOUDINARY_API_SECRET")

    if not all([cloud_name, api_key, api_secret]):
        return False

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )
    return True


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_complaint(
    title: str = Form(..., min_length=5, max_length=100),
    category: str = Form(...),
    description: str = Form(..., min_length=10, max_length=1000),
    location: str = Form(..., min_length=3, max_length=200),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    image: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user),
):
    title = title.strip()
    description = description.strip()
    location = location.strip()

    if category not in ALLOWED_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please select a valid complaint category.",
        )

    if not title or not description or not location:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Title, description, and location cannot be blank.",
        )

    # Coordinates are optional for backward compatibility, but must be
    # supplied together and fall within valid geographic ranges.
    if (latitude is None) != (longitude is None):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both latitude and longitude must be provided together.",
        )

    if latitude is not None and not -90 <= latitude <= 90:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Latitude must be between -90 and 90.",
        )

    if longitude is not None and not -180 <= longitude <= 180:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Longitude must be between -180 and 180.",
        )

    image_url = None
    image_public_id = None

    if image is not None:
        if image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Only JPG, PNG, and WEBP images are allowed.",
            )

        image_bytes = await image.read(MAX_IMAGE_SIZE + 1)
        if len(image_bytes) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Image size must be 5 MB or less.",
            )
        validate_image_content(image_bytes)
        # Reset the file pointer so Cloudinary can read the complete image.
        await image.seek(0)

        if not configure_cloudinary():
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Image upload is not configured yet. Please try again later.",
            )

        try:
            upload_result = cloudinary.uploader.upload(
                image.file,
                folder="civicsense/complaints",
                resource_type="image",
                allowed_formats=["jpg", "jpeg", "png", "webp"],
            )
            image_url = upload_result.get("secure_url")
            image_public_id = upload_result.get("public_id")
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Image upload failed. Please try again.",
            )

    complaint_data = {
        "title": title,
        "category": category,
        "description": description,
        "location": location,
        "latitude": latitude,
        "longitude": longitude,
        "image_url": image_url,
        "image_public_id": image_public_id,
        "user_id": ObjectId(current_user["id"]),
        "status": "Submitted",
        "created_at": datetime.now(timezone.utc),
    }

    
    
    result = None

    try:
        # Save the complaint
        result = db.complaints.insert_one(complaint_data)

        # Save the initial submission event
        db.complaint_history.insert_one({
            "complaint_id": result.inserted_id,
            "previous_status": None,
            "new_status": "Submitted",
            "changed_at": complaint_data["created_at"],
            "changed_by": ObjectId(current_user["id"])
        })

    except Exception:
        # Roll back the complaint if it was already inserted
        if result is not None:
            try:
                db.complaints.delete_one({
                    "_id": result.inserted_id
                })
            except Exception:
                pass

        # Clean up the uploaded image
        if image_public_id:
            try:
                cloudinary.uploader.destroy(
                    image_public_id,
                    resource_type="image"
                )
            except Exception:
                pass

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The complaint could not be saved. Please try again.",
        )


    # Notify all admins about the newly submitted complaint
    try:
        admin_users = list(
            db.users.find(
                {"role": "admin"},
                {"_id": 1}
            )
        )

        if admin_users:
            notifications = [
                {
                    "user_id": str(admin["_id"]),
                    "complaint_id": result.inserted_id,
                    "type": "new_complaint",
                    "message": (
                        f'New complaint "{title}" '
                        f'has been submitted under {category}.'
                    ),
                    "created_at": complaint_data["created_at"],
                    "is_read": False
                }
                for admin in admin_users
            ]

            db.notifications.insert_many(notifications)

    except Exception as error:
        print(f"Admin notification creation failed: {error}")

    return {
        "message": "Complaint submitted successfully",
        "complaint_id": str(result.inserted_id),
        "complaint": {
            "title": title,
            "category": category,
            "status": "Submitted",
            "location": location,
            "latitude": latitude,
            "longitude": longitude,
            "image_url": image_url,
        },
    }


@router.get("/{complaint_id}/history")
def get_complaint_history(
    complaint_id: str,
    current_user: dict = Depends(get_current_user)
):
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one({"_id": object_id})

    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found."
        )

    # Citizens can access only their own complaint history.
    # Admins can access all complaint histories.
    if (
        current_user.get("role") != "admin"
        and complaint["user_id"] != ObjectId(current_user["id"])
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found."
        )

    history_records = db.complaint_history.find(
        {"complaint_id": object_id}
    ).sort("changed_at", 1)

    history = []

    for record in history_records:
        actor = db.users.find_one(
            {"_id": record["changed_by"]},
            {"name": 1}
        )

        history.append({
            "previous_status": record["previous_status"],
            "new_status": record["new_status"],
            "changed_at": record["changed_at"].isoformat(),
            "changed_by": actor.get("name") if actor else "Unknown User"
        })

    return {
        "complaint_id": complaint_id,
        "current_status": complaint["status"],
        "total_updates": len(history),
        "history": history
    }



@router.get("/my")
def get_my_complaints(
    current_user: dict = Depends(get_current_user)
):
    complaints = db.complaints.find(
        {"user_id": ObjectId(current_user["id"])}
    ).sort("created_at", -1)

    result = []

    for complaint in complaints:
        result.append({
            "id": str(complaint["_id"]),
            "title": complaint["title"],
            "category": complaint["category"],
            "description": complaint["description"],
            "location": complaint["location"],
            "latitude": complaint.get("latitude"),
            "longitude": complaint.get("longitude"),
            "status": complaint["status"],
            "image_url": complaint.get("image_url"),
            "department": complaint.get("department"),
            "department_assigned_at": (
                complaint["department_assigned_at"].isoformat()
                if complaint.get("department_assigned_at")
                else None
            ),
            "created_at": complaint["created_at"].isoformat(),
        })

    return {
        "total": len(result),
        "complaints": result,
    }



@router.get("/{complaint_id}")
def get_complaint_details(
    complaint_id: str,
    current_user: dict = Depends(get_current_user)
):
    # Validate complaint ID
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one({
        "_id": object_id
    })

    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found."
        )

    # Citizens can access only their own complaints.
    # Admins can access all complaints.
    if (
        current_user.get("role") != "admin"
        and complaint["user_id"] != ObjectId(current_user["id"])
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found."
        )

    return {
        "id": str(complaint["_id"]),
        "title": complaint["title"],
        "category": complaint["category"],
        "description": complaint["description"],
        "location": complaint["location"],
        "status": complaint["status"],
        "department": complaint.get("department"),
        "department_assigned_at": (
            complaint["department_assigned_at"].isoformat()
            if complaint.get("department_assigned_at")
            else None
        ),

        # Original citizen-uploaded image
        "image_url": complaint.get("image_url"),

        # Before and After resolution proof
        "before_image_url": (
            complaint.get("before_image_url")
            or complaint.get("image_url")
        ),
        "after_image_url": complaint.get("after_image_url"),

        # Resolution information
        "resolution_note": complaint.get("resolution_note"),
        "proof_uploaded_at": (
            complaint["proof_uploaded_at"].isoformat()
            if complaint.get("proof_uploaded_at")
            else None
        ),
        "resolved_at": (
            complaint["resolved_at"].isoformat()
            if complaint.get("resolved_at")
            else None
        ),

        "created_at": complaint["created_at"].isoformat(),
        "updated_at": (
            complaint["updated_at"].isoformat()
            if complaint.get("updated_at")
            else None
        )
    }
