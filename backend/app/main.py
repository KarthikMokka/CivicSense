from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.routes.auth import limiter
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import test_connection
from app.routes.auth import (
    get_current_admin,
    router as auth_router
)
from app.routes.complaints import router as complaints_router
from app.routes.admin import router as admin_router
from app.routes.notifications import router as notifications_router

app = FastAPI(
    title="CivicSense API",
    description="Smart Civic Issue Reporting and Resolution Platform",
    version="1.0.0"
)
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
        "Accept"
    ],
)

# Register application routers
app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(admin_router)
app.include_router(notifications_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to CivicSense API!",
        "status": "Backend is running successfully"
    }

@app.get("/test-db")
def test_database(
    admin: dict = Depends(get_current_admin)
):
    try:
        test_connection()
        return {
            "message": "MongoDB connected successfully!",
            "database": "civicsense",
            "status": "Connected"
        }
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database health check failed."
        )