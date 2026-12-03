import subprocess
import sys
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import get_db
from app.services.threat_intel import add_to_blocklist

router = APIRouter(prefix="/api/admin", tags=["Admin Portal"])

class BlocklistAddRequest(BaseModel):
    item: str
    category: str # 'domain', 'upi', 'phone'

class ReportActionRequest(BaseModel):
    action: str # 'approve_as_scam', 'reject'

@router.get("/reports")
def get_admin_reports():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, user_id, target, category, description, status, created_at
        FROM reports
        ORDER BY id DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.post("/reports/{report_id}/action")
def moderate_report(report_id: int, req: ReportActionRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT target, category FROM reports WHERE id = ?", (report_id,))
    report = cursor.fetchone()
    if not report:
        conn.close()
        raise HTTPException(status_code=404, detail="Report not found.")

    target = report["target"]
    new_status = "verified_scam" if req.action == "approve_as_scam" else "rejected"

    cursor.execute("UPDATE reports SET status = ? WHERE id = ?", (new_status, report_id))
    conn.commit()
    conn.close()

    if req.action == "approve_as_scam":
        # Add to permanent blocklist
        cat = "upi" if "@" in target else "phone" if target.replace("+", "").isdigit() else "domain"
        add_to_blocklist(target, cat, "moderator_verified")

    return {"status": "success", "message": f"Report #{report_id} updated to {new_status}."}

@router.get("/blocklist")
def get_admin_blocklist():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, item, category, source, added_at FROM blocklist ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.post("/blocklist")
def add_blocklist_entry(req: BlocklistAddRequest):
    success = add_to_blocklist(req.item, req.category, "admin_manual")
    if not success:
        raise HTTPException(status_code=400, detail="Failed to add item to blocklist.")
    return {"status": "success", "message": f"Item '{req.item}' added to threat blocklist."}

@router.post("/retrain")
def trigger_retraining():
    script_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "ml", "train_models.py")
    try:
        res = subprocess.run([sys.executable, script_path], capture_output=True, text=True, check=True)
        return {
            "status": "success",
            "message": "Models retrained successfully.",
            "output": res.stdout
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Retraining error: {e}")

