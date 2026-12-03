import os
import re
import joblib

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "ml", "text_model.joblib")

_model = None

def get_text_model():
    global _model
    if _model is None:
        if os.path.exists(MODEL_PATH):
            _model = joblib.load(MODEL_PATH)
        else:
            raise RuntimeError(f"Text Model not found at {MODEL_PATH}.")
    return _model

# Red flag regex patterns with high specificity for Indian cyber fraud
PATTERNS = {
    "OTP_REQUEST": {
        "regex": r"(?:share|send|provide|enter|verify)\s*(?:the\s*)?(?:6[- ]?digit|4[- ]?digit)?\s*(?:otp|pin|cvv|password|mpin)",
        "code": "ASKS_OTP",
        "severity": "high",
        "message": "Asks for secret OTP, PIN, or banking passwords. Legitimate banks NEVER ask for your OTP."
    },
    "URGENT_BLOCK_THREAT": {
        "regex": r"(?:account|debit card|sim|card|connection)\s*(?:is|will be|has been)\s*(?:blocked|suspended|deactivated|disconnected|frozen)\s*(?:within|in|tonight)?\s*(?:\d{1,2}\s*(?:hours|hrs|pm|am))?",
        "code": "URGENT_THREAT",
        "severity": "high",
        "message": "Uses artificial urgency and fear tactics ('account blocked / power cut tonight') to pressure victims."
    },
    "ELECTRICITY_SCAM": {
        "regex": r"(?:electricity|power|bijli)\s*(?:bill|connection|power)\s*(?:will be disconnected|kat diya jayega|not updated)",
        "code": "ELECTRICITY_BILL_SCAM",
        "severity": "high",
        "message": "Matches known electricity bill scam pattern (claims power cutoff unless a private number is called)."
    },
    "LOTTERY_PRIZE_SCAM": {
        "regex": r"(?:kbc|lottery|lucky draw|winner|won|prize)\s*(?:of\s*)?(?:rs\.?|inr|₹)?\s*[\d,]+(?:\s*(?:lakh|crore))?",
        "code": "LOTTERY_FRAUD",
        "severity": "high",
        "message": "Claims unexpected lottery or prize winnings (classic KBC/Diwali lottery scam)."
    },
    "TASK_JOB_SCAM": {
        "regex": r"(?:part[- ]?time job|work from home|daily (?:income|earn)|like (?:youtube|videos)|telegram)\s*(?:rs\.?|inr|₹)?\s*[\d,]+",
        "code": "JOB_TASK_SCAM",
        "severity": "high",
        "message": "Promotes unrealistic work-from-home or Telegram video liking tasks (prepaid task fraud)."
    },
    "FAKE_KYC": {
        "regex": r"(?:kyc|pan card|aadhaar)\s*(?:update|link|suspended|pending|expired|verification)",
        "code": "FAKE_KYC_REQUEST",
        "severity": "medium",
        "message": "Demands immediate KYC or PAN linking to prevent service cancellation."
    },
    "DIGITAL_ARREST": {
        "regex": r"(?:cbi|cyber crime|police|customs|narcotics|arrest warrant|illegal parcel|digital court)",
        "code": "DIGITAL_ARREST_EXTORTION",
        "severity": "high",
        "message": "Threatens arrest by CBI/Police or customs seizure (classic 'Digital Arrest' extortion attempt)."
    }
}

MULTILINGUAL_TRIGGERS = [
    # Hindi / Hinglish
    ("bijli connection", "ELECTRICITY_BILL_SCAM", "धोखाधड़ी: बिजली बिल कटने की झूठी चेतावनी।"),
    ("khata band", "URGENT_THREAT", "धोखाधड़ी: बैंक खाता बंद होने का डर दिखाना।"),
    ("inaam jeeta", "LOTTERY_FRAUD", "धोखाधड़ी: फर्जी लॉटरी या इनाम का लालच।"),
    ("turant update kare", "FAKE_KYC_REQUEST", "धोखाधड़ी: तत्काल फर्जी केवाईसी का दबाव।"),
    ("otp bheje", "ASKS_OTP", "धोखाधड़ी: गोपनीय ओटीपी या पिन मांगना।"),
    # Kannada
    ("khateya kyc", "FAKE_KYC_REQUEST", "ವಂಚನೆ: ಬ್ಯಾಂಕ್ ಕೆವೈಸಿ ಅಮಾನತು ಸುಳ್ಳು ಬೆದರಿಕೆ."),
    ("vidyuth kat", "ELECTRICITY_BILL_SCAM", "ವಂಚನೆ: ವಿದ್ಯುತ್ ಬಿಲ್ ಪಾವತಿಸದಿದ್ದರೆ ಸಂಪರ್ಕ ಕಡಿತ ಸುಳ್ಳು ಕರೆ."),
    # Tamil
    ("kyc mudikkavillai", "FAKE_KYC_REQUEST", "மோசடி: வங்கி கேஒய்சி தடை செய்யப்படும் என்ற போலி எச்சரிக்கை."),
    ("parisu vendrullirgal", "LOTTERY_FRAUD", "மோசடி: போலி பரிசு அல்லது லாட்டரி அறிவிப்பு."),
    # Telugu
    ("bank account block", "URGENT_THREAT", "మోసం: బ్యాంక్ ఖాతా బ్లాక్ అవుతుందనే తప్పుడు బెదిరింపు."),
    ("pan link cheyandi", "FAKE_KYC_REQUEST", "మోసం: పాన్ కార్డ్ లింక్ చేయాలని ఒత్తిడి చేయడం.")
]

def analyze_text(text: str) -> dict:
    clean_text = text.strip()
    if not clean_text:
        return {
            "text": "",
            "risk": 0,
            "verdict": "safe",
            "reasons": [{"code": "EMPTY_INPUT", "severity": "safe", "message": "No text provided."}],
            "recommendations": []
        }

    lower_text = clean_text.lower()

    # 1. Regex rule evaluations
    reasons = []
    matched_codes = set()

    for pattern_key, meta in PATTERNS.items():
        if re.search(meta["regex"], lower_text, re.IGNORECASE):
            code = meta["code"]
            if code not in matched_codes:
                matched_codes.add(code)
                reasons.append({
                    "code": code,
                    "severity": meta["severity"],
                    "message": meta["message"]
                })

    # Multilingual phrase checks
    for phrase, code, localized_msg in MULTILINGUAL_TRIGGERS:
        if phrase in lower_text and code not in matched_codes:
            matched_codes.add(code)
            reasons.append({
                "code": code,
                "severity": "high",
                "message": localized_msg
            })

    # Check for embedded suspicious URLs or phone numbers
    urls_found = re.findall(r"https?://\S+|www\.\S+|bit\.ly/\S+|tinyurl\.com/\S+|rb\.gy/\S+", clean_text)
    if urls_found:
        reasons.append({
            "code": "CONTAINS_SUSPICIOUS_LINK",
            "severity": "medium",
            "message": f"Contains links ({urls_found[0][:30]}...) that redirect to unverified external sites."
        })

    # 2. ML NLP Model prediction
    try:
        model = get_text_model()
        prob_scam = float(model.predict_proba([clean_text])[0][1])
    except Exception as e:
        print(f"Text model fallback due to: {e}")
        prob_scam = min(1.0, len(reasons) * 0.35)

    # 3. Calculate Risk Score
    # Base risk is heavily driven by confirmed scam patterns (OTP, threats, electricity)
    rule_score = len(reasons) * 30.0
    if "ASKS_OTP" in matched_codes or "ELECTRICITY_BILL_SCAM" in matched_codes or "DIGITAL_ARREST_EXTORTION" in matched_codes:
        rule_score = max(rule_score, 88.0)

    combined_risk = 0.55 * (prob_scam * 100.0) + 0.45 * min(100.0, rule_score)

    if matched_codes:
        combined_risk = max(combined_risk, 75.0)

    final_risk = int(round(min(100.0, max(0.0, combined_risk))))

    # 4. Verdict
    if final_risk > 70:
        verdict = "dangerous"
    elif final_risk > 30:
        verdict = "suspicious"
    else:
        verdict = "safe"

    if not reasons:
        reasons.append({
            "code": "NO_SCAM_PATTERNS",
            "severity": "safe",
            "message": "No typical scam urgency, OTP requests, or lottery patterns detected."
        })

    # 5. Recommendations
    recommendations = []
    if verdict == "dangerous":
        recommendations.append("NEVER share any OTP, PIN, password, or CVV.")
        recommendations.append("DO NOT call back the phone number or click any links in this message.")
        recommendations.append("If this message claims a bank/power issue, contact the provider through their official website or verified app.")
        recommendations.append("Report financial fraud immediately to National Cybercrime Helpline 1930.")
    elif verdict == "suspicious":
        recommendations.append("Double-check the sender's identity through official channels before acting.")
        recommendations.append("Do not click links or install any APK files sent in the message.")
    else:
        recommendations.append("The message appears normal, but remember to never share your UPI PIN or banking passwords with anyone.")

    return {
        "text": clean_text,
        "risk": final_risk,
        "verdict": verdict,
        "reasons": reasons,
        "recommendations": recommendations,
        "details": {
            "ml_probability": round(prob_scam, 3),
            "matched_signals": list(matched_codes),
            "detected_urls": urls_found
        }
    }

