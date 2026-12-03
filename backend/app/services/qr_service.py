from urllib.parse import urlparse, parse_qs
from app.services.url_service import analyze_url
from app.services.text_service import analyze_text
from app.services.threat_intel import is_upi_in_blocklist

def parse_upi_payload(payload: str) -> dict:
    """Parse UPI QR code URI: upi://pay?pa=...&pn=...&am=...&cu=..."""
    parsed = urlparse(payload)
    params = parse_qs(parsed.query)

    vpa = params.get("pa", [""])[0]
    name = params.get("pn", [""])[0]
    amount = params.get("am", [""])[0]
    note = params.get("tn", [""])[0]
    currency = params.get("cu", ["INR"])[0]

    return {
        "vpa": vpa,
        "name": name,
        "amount": amount,
        "note": note,
        "currency": currency
    }

def analyze_qr_payload(payload: str) -> dict:
    raw = payload.strip()
    if not raw:
        return {
            "type": "empty",
            "verdict": "safe",
            "risk": 0,
            "reasons": [{"code": "EMPTY_QR", "severity": "safe", "message": "No QR payload detected."}],
            "recommendations": []
        }

    # Case 1: UPI Payment URI (e.g., upi://pay?...)
    if raw.lower().startswith("upi://pay"):
        upi_data = parse_upi_payload(raw)
        vpa = upi_data["vpa"]
        name = upi_data["name"]
        amount = upi_data["amount"]
        note = upi_data["note"]

        is_blocked = is_upi_in_blocklist(vpa)

        reasons = []
        # Critical Citizen Warning: Paying vs Receiving
        reasons.append({
            "code": "UPI_PAYMENT_WARNING",
            "severity": "high" if amount else "medium",
            "message": f"This QR is a PAYMENT REQUEST to '{name or vpa}'. Remember: You NEVER need to enter a UPI PIN or scan a QR to RECEIVE money!"
        })

        risk = 45
        if is_blocked:
            risk = 95
            reasons.append({
                "code": "KNOWN_FRAUDULENT_UPI",
                "severity": "high",
                "message": f"VPA '{vpa}' is reported as a known fraudulent UPI address."
            })

        # Check deceptive notes
        lower_note = (note + " " + name).lower()
        if any(term in lower_note for term in ["cashback", "refund", "reward", "lottery", "kbc", "prize", "bonus"]):
            risk = max(risk, 85)
            reasons.append({
                "code": "DECEPTIVE_UPI_COLLECT",
                "severity": "high",
                "message": "Claims to be a 'Refund/Cashback/Prize' but is actually deducting funds from your account."
            })

        verdict = "dangerous" if risk > 70 else "suspicious" if risk > 30 else "safe"

        recommendations = [
            "DO NOT scan or approve if someone told you that you are receiving money or a prize.",
            "Entering your UPI PIN will immediately transfer money out of your bank account.",
            "Verify the recipient name and VPA before making any genuine payment."
        ]

        return {
            "type": "upi",
            "payload": raw,
            "risk": risk,
            "verdict": verdict,
            "upi_details": upi_data,
            "reasons": reasons,
            "recommendations": recommendations
        }

    # Case 2: URL payload (Quishing protection)
    if raw.startswith(("http://", "https://", "www.")) or (len(raw.split(".")) >= 2 and "/" in raw):
        url_res = analyze_url(raw)
        # Add Quishing-specific advice
        url_res["type"] = "url"
        url_res["payload"] = raw
        url_res["recommendations"].insert(
            0, "Quishing Alert: This QR code opens a web link. Do not enter credentials on scanned links."
        )
        return url_res

    # Case 3: Plain text / Contact / SMS payload
    text_res = analyze_text(raw)
    text_res["type"] = "text"
    text_res["payload"] = raw
    return text_res

