
from fastapi import (
    APIRouter,
    HTTPException,
    status,
    Depends,
    Request
)
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from slowapi import Limiter
from slowapi.util import get_remote_address

from pymongo.errors import DuplicateKeyError
from app.database.connection import db
from app.schemas.user import UserRegister, UserLogin

from app.services.security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token
)

from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId


router = APIRouter(prefix="/auth", tags=["Authentication"])
limiter = Limiter(key_func=get_remote_address)
bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    token_data = verify_access_token(token)

    if token_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    try:
        user_id = ObjectId(token_data["user_id"])
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID"
        )

    user = db.users.find_one({"_id": user_id})

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }

def get_current_admin(
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return current_user

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: UserRegister):

    # Check whether email already exists
    existing_user = db.users.find_one({
    "email": str(user.email).lower()
})

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    # Create user document
    user_data = {
        "name": user.name,
        "email": str(user.email).lower(),
        "password": hash_password(user.password),
        "role": "citizen",
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = db.users.insert_one(user_data)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return {
        "message": "User registered successfully",
        "user_id": str(result.inserted_id),
        "name": user.name,
        "email": str(user.email).lower(),
        "role": "citizen"
    }

@router.post("/login")
@limiter.limit("5/minute")
def login_user(request: Request, user: UserLogin):

    # Find user by email
    existing_user = db.users.find_one({
        "email": str(user.email).lower()
    })

    # Check whether user exists
    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(
        user.password,
        existing_user["password"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Generate JWT access token
    access_token = create_access_token({
        "sub": str(existing_user["_id"]),
        "role": existing_user["role"]
    })

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(existing_user["_id"]),
            "name": existing_user["name"],
            "email": existing_user["email"],
            "role": existing_user["role"]
        }
    }

@router.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "message": "Authenticated user details",
        "user": current_user
    }