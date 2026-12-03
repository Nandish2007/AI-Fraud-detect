import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database import get_db
from app.services.url_service import analyze_url
from app.services.text_service import analyze_text
from app.services.qr_service import analyze_qr_payload

router = APIRouter(prefix="/api/scan", tags=["Scanning"])

class URLScanRequest(BaseModel):
    url: str
    user_id: Optional[int] = None

class TextScanRequest(BaseModel):
    text: str
    user_id: Optional[int] = None

class QRScanRequest(BaseModel):
    payload: str
    user_id: Optional[int] = None

def save_scan_result(scan_type: str, input_target: str, verdict: str, risk_score: int, reasons: list, details: dict, user_id: Optional[int] = None):
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO scans (user_id, scan_type, input_target, verdict, risk_score, reasons_json, details_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            scan_type,
            input_target,
            verdict,
            risk_score,
            json.dumps(reasons),
            json.dumps(details),
            datetime.utcnow().isoformat()
        ))
        conn.commit()
        scan_id = cursor.lastrowid
        conn.close()
        return scan_id
    except Exception as e:
        print(f"Error saving scan history: {e}")
        return None

@router.post("/url")
def scan_url_endpoint(req: URLScanRequest):
    if not req.url or not req.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty.")
    
    result = analyze_url(req.url)
    scan_id = save_scan_result(
        scan_type="url",
        input_target=req.url,
        verdict=result["verdict"],
        risk_score=result["risk"],
        reasons=result["reasons"],
        details=result.get("details", {}),
        user_id=req.user_id
    )
    result["scan_id"] = scan_id
    return result

@router.post("/text")
def scan_text_endpoint(req: TextScanRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Message text cannot be empty.")
    
    result = analyze_text(req.text)
    scan_id = save_scan_result(
        scan_type="text",
        input_target=req.text[:200],  # store preview
        verdict=result["verdict"],
        risk_score=result["risk"],
        reasons=result["reasons"],
        details=result.get("details", {}),
        user_id=req.user_id
    )
    result["scan_id"] = scan_id
    return result

@router.post("/qr")
def scan_qr_endpoint(req: QRScanRequest):
    if not req.payload or not req.payload.strip():
        raise HTTPException(status_code=400, detail="QR payload cannot be empty.")
    
    result = analyze_qr_payload(req.payload)
    scan_id = save_scan_result(
        scan_type="qr",
        input_target=req.payload[:200],
        verdict=result["verdict"],
        risk_score=result["risk"],
        reasons=result["reasons"],
        details=result.get("upi_details") or result.get("details") or {},
        user_id=req.user_id
    )
    result["scan_id"] = scan_id
    return result

