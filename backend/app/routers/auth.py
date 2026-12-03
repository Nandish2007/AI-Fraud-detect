import hashlib
import jwt
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.database import get_db

SECRET_KEY = "cyber_guard_super_secret_jwt_key_2026"
ALGORITHM = "HS256"

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def create_jwt_token(user_id: int, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    language: Optional[str] = "en"

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register")
def register(req: RegisterRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM users WHERE email = ?", (req.email.lower().strip(),))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="User with this email already exists.")

    pwd_hash = hash_password(req.password)
    now_str = datetime.utcnow().isoformat()
    role = "admin" if "admin" in req.email.lower() else "citizen"

    cursor.execute("""
        INSERT INTO users (name, email, password_hash, language, role, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (req.name.strip(), req.email.lower().strip(), pwd_hash, req.language, role, now_str))
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()

    token = create_jwt_token(user_id, req.email.lower().strip(), role)
    return {
        "status": "success",
        "token": token,
        "user": {
            "id": user_id,
            "name": req.name,
            "email": req.email,
            "language": req.language,
            "role": role
        }
    }

@router.post("/login")
def login(req: LoginRequest):
    conn = get_db()
    cursor = conn.cursor()
    pwd_hash = hash_password(req.password)
    cursor.execute("""
        SELECT id, name, email, language, role 
        FROM users 
        WHERE email = ? AND password_hash = ?
    """, (req.email.lower().strip(), pwd_hash))
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_jwt_token(user["id"], user["email"], user["role"])
    return {
        "status": "success",
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "language": user["language"],
            "role": user["role"]
        }
    }

