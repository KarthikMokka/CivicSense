
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime, timezone

from app.database.connection import db
from app.routes.auth import get_current_user

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
def get_notifications(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    notifications = list(
        db.notifications.find(
            {"user_id": user_id}
        ).sort("created_at", -1)
    )

    unread_count = db.notifications.count_documents({
        "user_id": user_id,
        "is_read": False
    })

    for notification in notifications:
        notification["id"] = str(notification.pop("_id"))
        notification["complaint_id"] = str(
            notification["complaint_id"]
        ) if notification.get("complaint_id") else None

    return {
        "notifications": notifications,
        "unread_count": unread_count
    }


@router.patch("/{notification_id}/read")
def mark_notification_as_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid notification ID"
        )

    result = db.notifications.update_one(
        {
            "_id": ObjectId(notification_id),
            "user_id": current_user["id"]
        },
        {
            "$set": {
                "is_read": True,
                "read_at": datetime.now(timezone.utc)
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return {"message": "Notification marked as read"}


@router.patch("/read-all")
def mark_all_notifications_as_read(
    current_user: dict = Depends(get_current_user)
):
    result = db.notifications.update_many(
        {
            "user_id": current_user["id"],
            "is_read": False
        },
        {
            "$set": {
                "is_read": True,
                "read_at": datetime.now(timezone.utc)
            }
        }
    )

    return {
        "message": "All notifications marked as read",
        "updated_count": result.modified_count
    }
