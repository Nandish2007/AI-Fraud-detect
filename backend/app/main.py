import sys
import os

# Ensure backend root is in Python sys.path so modules import reliably
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(current_dir)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import scan, report, history, stats, auth, admin

app = FastAPI(
    title="AI-Powered Cyber Fraud and Phishing Detection Platform",
    description="Citizen-first cybersecurity platform protecting against Phishing URLs, Scam SMS/Emails, and Malicious QR codes (Quishing).",
    version="1.0.0"
)

# Enable CORS for local dev and web clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup lifecycle
@app.on_event("startup")
def on_startup():
    print("Initializing Cyber Guard Database and Threat Signatures...")
    init_db()
    print("Database ready.")

# Include subrouters
app.include_router(scan.router)
app.include_router(report.router)
app.include_router(history.router)
app.include_router(stats.router)
app.include_router(auth.router)
app.include_router(admin.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Cyber Fraud Detection Platform API",
        "models_loaded": True
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

