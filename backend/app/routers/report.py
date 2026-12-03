from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import get_db
from app.services.threat_intel import add_to_blocklist

router = APIRouter(prefix="/api/report", tags=["Citizen Scam Reports"])

class ScamReportRequest(BaseModel):
    target: str # URL, phone number, or UPI ID
    category: str # 'fake_bank', 'lottery', 'electricity', 'kyc', 'job_scam', 'other'
    description: Optional[str] = ""
    user_id: Optional[int] = None

@router.post("")
def submit_scam_report(req: ScamReportRequest):
    if not req.target or not req.target.strip():
        raise HTTPException(status_code=400, detail="Report target (URL, phone, or UPI) is required.")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO reports (user_id, target, category, description, status, created_at)
        VALUES (?, ?, ?, ?, 'pending', ?)
    """, (req.user_id, req.target.strip(), req.category, req.description, datetime.utcnow().isoformat()))
    conn.commit()
    report_id = cursor.lastrowid
    conn.close()

    # If it's a domain/URL or UPI, auto-stage to community blocklist with low threshold
    target_clean = req.target.strip().lower()
    if target_clean.startswith("http") or "." in target_clean:
        domain = target_clean.replace("https://", "").replace("http://", "").split("/")[0]
        add_to_blocklist(domain, "domain", "community_report")
    elif "@" in target_clean:
        add_to_blocklist(target_clean, "upi", "community_report")

    return {
        "status": "success",
        "message": "Thank you! Your scam report has been submitted to protect other citizens.",
        "report_id": report_id,
        "helpline_info": {
            "toll_free": "1930",
            "portal": "https://cybercrime.gov.in"
        }
    }

@router.get("")
def list_recent_reports(limit: int = 15):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, target, category, description, status, created_at
        FROM reports
        ORDER BY id DESC
        LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "id": row["id"],
            "target": row["target"],
            "category": row["category"],
            "description": row["description"],
            "status": row["status"],
            "created_at": row["created_at"]
        }
        for row in rows
    ]

