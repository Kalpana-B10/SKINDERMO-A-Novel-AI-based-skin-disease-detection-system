
import os
import io
import jwt
import httpx

from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

from fastapi import (
    FastAPI, UploadFile, File, HTTPException, Depends
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from pwdlib import PasswordHash
from PIL import Image

from database import get_connection, create_tables
from preprocessing import preprocess_image


# =====================================
# 1. CONFIGURATION
# =====================================

SECRET_KEY = "ijvqXWwzCg3d5JJUtczLybEKuqACl_ATDJ_rrfQj38s"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

security = HTTPBearer()
password_hash = PasswordHash.recommended()

# =====================================
# 2. PYTORCH API CONFIGURATION
# =====================================

PYTORCH_API_URL = "http://127.0.0.1:8001"


# =====================================
# 3. LIFESPAN
# =====================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    create_tables()
    print("Database initialized successfully!")

    print("SKINDERMO backend is ready.")
    print("PyTorch inference will be handled by the separate API.")

    yield

    print("SKINDERMO backend stopped.")


# =====================================
# 4. CREATE FASTAPI APP
# =====================================

app = FastAPI(
    title="SKINDERMO API",
    description="AI-Based Skin Lesion Image Analysis System",
    version="1.0.0",
    lifespan=lifespan
)


# =====================================
# 5. CORS
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# 6. JWT AUTHENTICATION
# =====================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token. Please log in again."
        )

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id, name, email FROM users WHERE id = ?",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User account not found."
            )

        return dict(user)

    finally:
        connection.close()


# =====================================
# 7. REQUEST MODELS
# =====================================

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# =====================================
# 8. HOME AND HEALTH
# =====================================

@app.get("/")
def home():
    return {"message": "Welcome to SKINDERMO Backend!"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# =====================================
# 9. USER REGISTRATION
# =====================================

@app.post("/register")
def register_user(user: RegisterRequest):

    if len(user.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters."
        )

    hashed_password = password_hash.hash(user.password)

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
            """,
            (user.name, user.email.lower(), hashed_password)
        )

        connection.commit()

        return {
            "status": "success",
            "message": "User registered successfully!"
        }

    except Exception as error:
        connection.rollback()

        if "UNIQUE constraint failed" in str(error):
            raise HTTPException(
                status_code=409,
                detail="This email is already registered."
            )

        raise HTTPException(
            status_code=500,
            detail="Registration failed."
        )

    finally:
        connection.close()


# =====================================
# 10. USER LOGIN
# =====================================

@app.post("/login")
def login_user(user: LoginRequest):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM users WHERE email = ?",
            (user.email.lower(),)
        )

        db_user = cursor.fetchone()

        if not db_user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password."
            )

        if not password_hash.verify(
            user.password,
            db_user["password_hash"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password."
            )

        expiry = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

        token = jwt.encode(
            {
                "sub": str(db_user["id"]),
                "exp": expiry
            },
            SECRET_KEY,
            algorithm=ALGORITHM
        )

        return {
            "status": "success",
            "message": "Login successful!",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": db_user["id"],
                "name": db_user["name"],
                "email": db_user["email"]
            }
        }

    finally:
        connection.close()


# =====================================
# 11. PROTECTED USER PROFILE
# =====================================

@app.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):

    return {
        "status": "success",
        "user": current_user
    }


# =====================================
# 12. IMAGE UPLOAD
# =====================================

@app.post("/upload-image")
async def upload_image(file: UploadFile = File(...)):

    allowed_types = ["image/jpeg", "image/png"]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )

    contents = await file.read()

    try:
        image = Image.open(io.BytesIO(contents))
        image.load()

        processed_image = preprocess_image(image)

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    return {
        "filename": file.filename,
        "message": "Image preprocessing successful!",
        "image_shape": list(processed_image.shape),
        "status": "success"
    }


# =====================================
# 13. AI PREDICTION
# =====================================



@app.post("/predict")
async def predict_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    allowed_types = ["image/jpeg", "image/png"]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )

    contents = await file.read()

    # Validate uploaded image
    try:
        image = Image.open(io.BytesIO(contents))
        image.load()
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    # Send image to the PyTorch API
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{PYTORCH_API_URL}/predict/all",
                files={
                    "file": (
                        file.filename or "uploaded_image.jpg",
                        contents,
                        file.content_type
                    )
                }
            )
            response.raise_for_status()
            predictions = response.json()

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="PyTorch inference service is unavailable."
        )
    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=502,
            detail="PyTorch inference service returned an error."
        )

    # Convert model names to the existing frontend format
    model_names = {
        "resnet50": "ResNet50",
        "densenet121": "DenseNet121",
        "inceptionv3": "InceptionV3"
    }

    if not isinstance(predictions, list) or len(predictions) != 3:
        raise HTTPException(
            status_code=502,
            detail="Unexpected response from PyTorch API."
        )

    results = {}

    for prediction in predictions:
        model_name = model_names.get(prediction.get("model"))

        if not model_name:
            raise HTTPException(
                status_code=502,
                detail="Unknown model returned by PyTorch API."
            )

        results[model_name] = {
            "predicted_class": prediction["class_name"],
            "confidence": prediction["confidence"],
            "class_probabilities": prediction["class_probabilities"]
        }

    # Save analysis and predictions in SQLite
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO analyses (user_id, filename)
            VALUES (?, ?)
            """,
            (current_user["id"], file.filename or "uploaded_image")
        )

        analysis_id = cursor.lastrowid

        for model_name, result in results.items():
            cursor.execute(
                """
                INSERT INTO model_predictions
                (analysis_id, model_name, predicted_class, confidence)
                VALUES (?, ?, ?, ?)
                """,
                (
                    analysis_id,
                    model_name,
                    result["predicted_class"],
                    result["confidence"]
                )
            )

        connection.commit()

    except Exception:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save prediction history."
        )

    finally:
        connection.close()

    return {
        "status": "success",
        "analysis_id": analysis_id,
        "filename": file.filename,
        "results": results,
        "disclaimer": "Experimental AI output only. Not a medical diagnosis."
    }



@app.get("/history")
def get_analysis_history(
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                a.id AS analysis_id,
                a.filename,
                a.created_at,
                p.model_name,
                p.predicted_class,
                p.confidence
            FROM analyses a
            LEFT JOIN model_predictions p
                ON a.id = p.analysis_id
            WHERE a.user_id = ?
            ORDER BY a.created_at DESC, p.id ASC
            """,
            (current_user["id"],)
        )

        rows = cursor.fetchall()
        history = {}

        for row in rows:
            analysis_id = row["analysis_id"]

            if analysis_id not in history:
                history[analysis_id] = {
                    "analysis_id": analysis_id,
                    "filename": row["filename"],
                    "created_at": row["created_at"],
                    "results": {}
                }

            if row["model_name"]:
                history[analysis_id]["results"][row["model_name"]] = {
                    "predicted_class": row["predicted_class"],
                    "confidence": row["confidence"]
                }

        return {
            "status": "success",
            "total_analyses": len(history),
            "history": list(history.values())
        }

    finally:
        connection.close()

