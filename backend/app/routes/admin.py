from PIL import Image, UnidentifiedImageError
from io import BytesIO
import os
from datetime import datetime, timezone
from typing import Optional

import cloudinary
import cloudinary.uploader

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from pydantic import BaseModel, Field

from app.database.connection import db
from app.routes.auth import get_current_admin


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# --------------------------------------------------
# CONSTANTS AND MODELS
# --------------------------------------------------

MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}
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

class ComplaintStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(Submitted|In Progress|Resolved)$"
    )


DEPARTMENTS = [
    "Roads & Infrastructure",
    "Electricity",
    "Water Supply",
    "Sanitation",
    "Public Safety",
    "Other",
]


class DepartmentAssignment(BaseModel):
    department: str = Field(
        pattern="^(Roads & Infrastructure|Electricity|Water Supply|Sanitation|Public Safety|Other)$"
    )


# --------------------------------------------------
# CLOUDINARY HELPERS
# --------------------------------------------------

def configure_cloudinary():
    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
    api_key = os.getenv("CLOUDINARY_API_KEY")
    api_secret = os.getenv("CLOUDINARY_API_SECRET")

    if not all([cloud_name, api_key, api_secret]):
        return False

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True
    )

    return True


async def upload_resolution_image(image: UploadFile):
    if image.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    image_bytes = await image.read(MAX_IMAGE_SIZE + 1)

    if len(image_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image cannot be empty."
        )

    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Each image must be 5 MB or less."
        )
    
    # Validate the actual image content
    validate_image_content(image_bytes)

    await image.seek(0)

    result = cloudinary.uploader.upload(
        image.file,
        folder="civicsense/resolution-proof",
        resource_type="image",
        allowed_formats=["jpg", "jpeg", "png", "webp"]
    )

    image_url = result.get("secure_url")
    public_id = result.get("public_id")

    if not image_url or not public_id:
        if public_id:
            cloudinary.uploader.destroy(public_id)

        raise RuntimeError(
            "Cloudinary returned incomplete image information."
        )

    return image_url, public_id


def delete_cloudinary_images(public_ids):
    for public_id in public_ids:
        try:
            cloudinary.uploader.destroy(
                public_id,
                resource_type="image"
            )
        except Exception:
            pass


# --------------------------------------------------
# 1. ADMIN DASHBOARD STATISTICS
# --------------------------------------------------

@router.get("/stats")
def get_admin_stats(
    admin: dict = Depends(get_current_admin)
):
    total = db.complaints.count_documents({})

    submitted = db.complaints.count_documents(
        {"status": "Submitted"}
    )

    in_progress = db.complaints.count_documents(
        {"status": "In Progress"}
    )

    resolved = db.complaints.count_documents(
        {"status": "Resolved"}
    )

    return {
        "total_complaints": total,
        "submitted": submitted,
        "in_progress": in_progress,
        "resolved": resolved
    }


# --------------------------------------------------
# 2. ADMIN ANALYTICS
# --------------------------------------------------

@router.get("/analytics")
def get_admin_analytics(
    admin: dict = Depends(get_current_admin)
):
    now = datetime.now(timezone.utc)

    month_number = now.month - 5
    year = now.year

    while month_number <= 0:
        month_number += 12
        year -= 1

    start_date = datetime(
        year,
        month_number,
        1,
        tzinfo=timezone.utc
    )

    # Category breakdown
    category_data = list(
        db.complaints.aggregate([
            {
                "$group": {
                    "_id": "$category",
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"count": -1}}
        ])
    )

    category_breakdown = [
        {
            "category": item["_id"] or "Uncategorized",
            "count": item["count"]
        }
        for item in category_data
    ]

    # Monthly complaint trends
    monthly_data = list(
        db.complaints.aggregate([
            {
                "$match": {
                    "created_at": {"$gte": start_date}
                }
            },
            {
                "$group": {
                    "_id": {
                        "$dateToString": {
                            "format": "%Y-%m",
                            "date": "$created_at",
                            "timezone": "UTC"
                        }
                    },
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"_id": 1}}
        ])
    )

    monthly_lookup = {
        item["_id"]: item["count"]
        for item in monthly_data
    }

    monthly_trends = []

    for offset in range(6):
        month = month_number + offset
        month_year = year

        while month > 12:
            month -= 12
            month_year += 1

        month_key = f"{month_year}-{month:02d}"

        monthly_trends.append({
            "month": month_key,
            "count": monthly_lookup.get(month_key, 0)
        })

    # Status distribution
    total = db.complaints.count_documents({})

    submitted = db.complaints.count_documents(
        {"status": "Submitted"}
    )

    in_progress = db.complaints.count_documents(
        {"status": "In Progress"}
    )

    resolved = db.complaints.count_documents(
        {"status": "Resolved"}
    )

    resolution_rate = (
        round((resolved / total) * 100, 2)
        if total > 0 else 0
    )

    return {
        "total_complaints": total,
        "resolution_rate": resolution_rate,
        "status_distribution": {
            "submitted": submitted,
            "in_progress": in_progress,
            "resolved": resolved
        },
        "category_breakdown": category_breakdown,
        "monthly_trends": monthly_trends
    }


# --------------------------------------------------
# 3. VIEW ALL COMPLAINTS
# --------------------------------------------------

@router.get("/complaints")
def get_all_complaints(
    admin: dict = Depends(get_current_admin)
):
    complaints = db.complaints.find().sort(
        "created_at", -1
    )

    result = []

    for complaint in complaints:
        citizen = db.users.find_one(
            {"_id": complaint["user_id"]},
            {"name": 1, "email": 1}
        )

        result.append({
            "id": str(complaint["_id"]),
            "title": complaint["title"],
            "category": complaint["category"],
            "description": complaint["description"],
            "location": complaint["location"],
            # Coordinates are optional for older complaints.
            "latitude": complaint.get("latitude"),
            "longitude": complaint.get("longitude"),
            "image_url": complaint.get("image_url"),
            "status": complaint["status"],
            "created_at": complaint["created_at"].isoformat(),

            # Department assignment
            "department": complaint.get("department"),
            "department_assigned_at": (
                complaint["department_assigned_at"].isoformat()
                if complaint.get("department_assigned_at")
                else None
            ),

            # Resolution information
            "before_image_url": (
                complaint.get("before_image_url")
                or complaint.get("image_url")
            ),
            "after_image_url": complaint.get("after_image_url"),
            "resolution_note": complaint.get("resolution_note"),

            "citizen": {
                "name": citizen.get("name") if citizen else None,
                "email": citizen.get("email") if citizen else None
            }
        })

    return {
        "total": len(result),
        "complaints": result
    }


# --------------------------------------------------
# 4. ASSIGN COMPLAINT TO A DEPARTMENT
# --------------------------------------------------

@router.patch("/complaints/{complaint_id}/department")
def assign_complaint_department(
    complaint_id: str,
    assignment: DepartmentAssignment,
    admin: dict = Depends(get_current_admin)
):
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one(
        {"_id": object_id},
        {"_id": 1, "user_id": 1, "title": 1}
    )

    if complaint is None:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    assigned_at = datetime.now(timezone.utc)
    admin_id = ObjectId(admin["id"])

    result = db.complaints.update_one(
        {"_id": object_id},
        {
            "$set": {
                "department": assignment.department,
                "department_assigned_at": assigned_at,
                "department_assigned_by": admin_id
            }
        }
    )


    
    if result.matched_count != 1:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    # Create notification for the citizen
    db.notifications.insert_one({
        "user_id": str(complaint["user_id"]),
        "complaint_id": object_id,
        "type": "department_assigned",
        "message": (
            f'Your complaint "{complaint["title"]}" '
            f'has been assigned to {assignment.department}.'
        ),
        "created_at": assigned_at,
        "is_read": False
    })

    return {
        "message": "Department assigned successfully.",
        "complaint_id": complaint_id,
        "department": assignment.department,
        "department_assigned_at": assigned_at.isoformat()
    }


# --------------------------------------------------
# 5. UPLOAD RESOLUTION PROOF
# --------------------------------------------------

@router.post("/complaints/{complaint_id}/resolution-proof")
async def upload_resolution_proof(
    complaint_id: str,
    after_image: UploadFile = File(...),
    before_image: Optional[UploadFile] = File(None),
    resolution_note: str = Form(..., min_length=10, max_length=1000),
    admin: dict = Depends(get_current_admin)
):
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one(
        {"_id": object_id}
    )

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    if complaint["status"] != "In Progress":
        raise HTTPException(
            status_code=400,
            detail="Resolution proof can only be uploaded for In Progress complaints."
        )

    if complaint.get("after_image_url"):
        raise HTTPException(
            status_code=409,
            detail="Resolution proof has already been uploaded."
        )

    resolution_note = resolution_note.strip()

    if len(resolution_note) < 10:
        raise HTTPException(
            status_code=422,
            detail="Resolution note must contain at least 10 characters."
        )

    # Reuse the original citizen image if available.
    existing_before_url = complaint.get("image_url")
    existing_before_public_id = complaint.get("image_public_id")

    # If no original photo exists, require an admin Before photo.
    if not existing_before_url and before_image is None:
        raise HTTPException(
            status_code=400,
            detail="A Before photo is required because the citizen did not upload one."
        )

    if not configure_cloudinary():
        raise HTTPException(
            status_code=503,
            detail="Image upload service is not configured."
        )

    uploaded_public_ids = []

    try:
        # Determine the Before image.
        if existing_before_url:
            before_url = existing_before_url
            before_public_id = existing_before_public_id
        else:
            before_url, before_public_id = (
                await upload_resolution_image(before_image)
            )

            uploaded_public_ids.append(before_public_id)

        # Upload mandatory After image.
        after_url, after_public_id = (
            await upload_resolution_image(after_image)
        )

        uploaded_public_ids.append(after_public_id)

        uploaded_at = datetime.now(timezone.utc)
        admin_id = ObjectId(admin["id"])

        result = db.complaints.update_one(
            {
                "_id": object_id,
                "status": "In Progress",
                "after_image_url": {"$exists": False}
            },
            {
                "$set": {
                    "before_image_url": before_url,
                    "before_image_public_id": before_public_id,
                    "after_image_url": after_url,
                    "after_image_public_id": after_public_id,
                    "resolution_note": resolution_note,
                    "proof_uploaded_at": uploaded_at,
                    "proof_uploaded_by": admin_id
                }
            }
        )

        if result.modified_count != 1:
            raise RuntimeError(
                "Complaint was changed by another request. Please refresh and try again."
            )

        return {
            "message": "Resolution proof uploaded successfully.",
            "complaint_id": complaint_id,
            "before_image_url": before_url,
            "after_image_url": after_url,
            "resolution_note": resolution_note,
            "proof_uploaded_at": uploaded_at.isoformat()
        }

    except HTTPException:
        delete_cloudinary_images(uploaded_public_ids)
        raise

    except Exception:
        delete_cloudinary_images(uploaded_public_ids)

        raise HTTPException(
            status_code=502,
            detail="Resolution proof upload failed. Please try again."
        )


# --------------------------------------------------
# 6. UPDATE COMPLAINT STATUS AND RECORD HISTORY
# --------------------------------------------------

@router.patch("/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: str,
    update: ComplaintStatusUpdate,
    admin: dict = Depends(get_current_admin)
):
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one(
        {"_id": object_id}
    )

    if complaint is None:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    previous_status = complaint["status"]
    new_status = update.status

    # Check whether the status is already set
    if previous_status == new_status:
        return {
            "message": "Complaint already has this status.",
            "complaint_id": complaint_id,
            "new_status": new_status
        }

    # Allow only valid status transitions
    allowed_transitions = {
        "Submitted": ["In Progress"],
        "In Progress": ["Resolved"],
        "Resolved": []
    }

    if new_status not in allowed_transitions.get(previous_status, []):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid status transition: "
                f"{previous_status} to {new_status}."
            )
        )

    # Require complete resolution proof before resolving
    if new_status == "Resolved":
        before_image = complaint.get("before_image_url")
        after_image = complaint.get("after_image_url")
        resolution_note = complaint.get("resolution_note")

        if not before_image or not after_image:
            raise HTTPException(
                status_code=400,
                detail="Both Before and After photos are required before resolving this complaint."
            )

        if not resolution_note or len(resolution_note.strip()) < 10:
            raise HTTPException(
                status_code=400,
                detail="A valid resolution note is required."
            )

    changed_at = datetime.now(timezone.utc)
    admin_id = ObjectId(admin["id"])

    # Update only if the status has not changed since it was read
    result = db.complaints.update_one(
        {
            "_id": object_id,
            "status": previous_status
        },
        {
            "$set": {
                "status": new_status,
                "updated_at": changed_at,
                "updated_by": admin_id
            }
        }
    )

    if result.modified_count != 1:
        raise HTTPException(
            status_code=409,
            detail="Complaint status changed. Please refresh and try again."
        )

    # Save complaint status history
    try:
        db.complaint_history.insert_one({
            "complaint_id": object_id,
            "previous_status": previous_status,
            "new_status": new_status,
            "changed_at": changed_at,
            "changed_by": admin_id
        })

    except Exception:
        # Roll back status update if history insertion fails
        db.complaints.update_one(
            {
                "_id": object_id,
                "status": new_status,
                "updated_at": changed_at
            },
            {
                "$set": {
                    "status": previous_status
                },
                "$unset": {
                    "updated_at": "",
                    "updated_by": ""
                }
            }
        )

        raise HTTPException(
            status_code=500,
            detail="Status history could not be saved. Please try again."
        )

    # Record resolution metadata
    if new_status == "Resolved":
        db.complaints.update_one(
            {"_id": object_id},
            {
                "$set": {
                    "resolved_at": changed_at,
                    "resolved_by": admin_id
                }
            }
        )

    # Notify the citizen about the status change
    try:
        db.notifications.insert_one({
            "user_id": str(complaint["user_id"]),
            "complaint_id": object_id,
            "type": "status_changed",
            "message": (
                f'Your complaint "{complaint["title"]}" '
                f'status has changed from {previous_status} '
                f'to {new_status}.'
            ),
            "created_at": changed_at,
            "is_read": False
        })

    except Exception:
        # Do not fail the status update if notification creation fails
        pass

    return {
        "message": "Complaint status updated successfully.",
        "complaint_id": complaint_id,
        "previous_status": previous_status,
        "new_status": new_status
    }


# --------------------------------------------------
# 7. GET COMPLAINT STATUS HISTORY
# --------------------------------------------------

@router.get("/complaints/{complaint_id}/history")
def get_complaint_history(
    complaint_id: str,
    admin: dict = Depends(get_current_admin)
):
    if not ObjectId.is_valid(complaint_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid complaint ID."
        )

    object_id = ObjectId(complaint_id)

    complaint = db.complaints.find_one(
        {"_id": object_id}
    )

    if complaint is None:
        raise HTTPException(
            status_code=404,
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
            "changed_by": (
                actor.get("name")
                if actor else "Unknown User"
            )
        })

    return {
        "complaint_id": complaint_id,
        "current_status": complaint["status"],
        "total_updates": len(history),
        "history": history
    }
