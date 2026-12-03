import json
from typing import Optional
from fastapi import APIRouter
from app.database import get_db

router = APIRouter(prefix="/api/history", tags=["Scan History"])

@router.get("")
def get_scan_history(user_id: Optional[int] = None, limit: int = 25):
    conn = get_db()
    cursor = conn.cursor()
    if user_id:
        cursor.execute("""
            SELECT id, user_id, scan_type, input_target, verdict, risk_score, reasons_json, created_at
            FROM scans
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT ?
        """, (user_id, limit))
    else:
        cursor.execute("""
            SELECT id, user_id, scan_type, input_target, verdict, risk_score, reasons_json, created_at
            FROM scans
            ORDER BY id DESC
            LIMIT ?
        """, (limit,))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for row in rows:
        reasons = []
        try:
            reasons = json.loads(row["reasons_json"])
        except Exception:
            pass
        results.append({
            "id": row["id"],
            "user_id": row["user_id"],
            "scan_type": row["scan_type"],
            "input_target": row["input_target"],
            "verdict": row["verdict"],
            "risk_score": row["risk_score"],
            "reasons": reasons,
            "created_at": row["created_at"]
        })
    return results

@router.delete("")
def clear_scan_history(user_id: Optional[int] = None):
    conn = get_db()
    cursor = conn.cursor()
    if user_id:
        cursor.execute("DELETE FROM scans WHERE user_id = ?", (user_id,))
    else:
        cursor.execute("DELETE FROM scans")
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Scan history cleared successfully."}

