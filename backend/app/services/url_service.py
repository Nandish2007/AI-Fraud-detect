import os
import joblib
import numpy as np
from urllib.parse import urlparse
from ml.feature_extraction import extract_url_features, get_url_feature_vector, get_url_reasons
from app.services.threat_intel import is_domain_in_blocklist

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "ml", "url_model.joblib")

_model = None

def get_url_model():
    global _model
    if _model is None:
        if os.path.exists(MODEL_PATH):
            _model = joblib.load(MODEL_PATH)
        else:
            raise RuntimeError(f"URL Model not found at {MODEL_PATH}. Please train the model first.")
    return _model

def analyze_url(url_str: str) -> dict:
    url = url_str.strip()
    if not url:
        return {
            "risk": 0,
            "verdict": "safe",
            "reasons": [{"code": "EMPTY_INPUT", "severity": "safe", "message": "No URL provided."}],
            "details": {}
        }

    # Normalize protocol if missing
    if not url.startswith(("http://", "https://", "ftp://")):
        normalized_url = "http://" + url
    else:
        normalized_url = url

    # 1. Feature extraction
    features = extract_url_features(normalized_url)
    vector = get_url_feature_vector(features)

    # 2. Blocklist verification
    is_blocked = is_domain_in_blocklist(normalized_url)

    # 3. ML Model prediction
    try:
        model = get_url_model()
        prob_phishing = float(model.predict_proba([vector])[0][1])
    except Exception as e:
        print(f"Model prediction fallback due to: {e}")
        # Rule-based fallback if model fails
        score_sum = 0
        if features["is_ip"]: score_sum += 40
        if features["is_lookalike"]: score_sum += 50
        if features["is_shortener"]: score_sum += 25
        if features["has_suspicious_tld"]: score_sum += 30
        if features["keyword_count"] > 0: score_sum += features["keyword_count"] * 15
        prob_phishing = min(1.0, score_sum / 100.0)

    # 4. Multi-factor Weighted Risk Score Computation
    # risk = 0.50*ML_url + 0.25*blocklist_hit + 0.15*domain_risk + 0.10*structural_risk
    ml_component = prob_phishing * 100.0
    blocklist_component = 100.0 if is_blocked else 0.0

    domain_risk = 0.0
    if features["is_lookalike"]: domain_risk += 60.0
    if features["has_suspicious_tld"]: domain_risk += 25.0
    if features["domain_entropy"] > 4.2: domain_risk += 15.0
    domain_risk = min(100.0, domain_risk)

    structural_risk = 0.0
    if features["is_ip"]: structural_risk += 40.0
    if features["is_shortener"]: structural_risk += 30.0
    if features["has_https"] == 0: structural_risk += 15.0
    if features["keyword_count"] >= 2: structural_risk += 15.0
    structural_risk = min(100.0, structural_risk)

    raw_risk = (
        0.50 * ml_component +
        0.25 * blocklist_component +
        0.15 * domain_risk +
        0.10 * structural_risk
    )

    # Hard overrides for critical security threats
    if is_blocked:
        raw_risk = max(raw_risk, 92.0)
    elif features["is_lookalike"]:
        raw_risk = max(raw_risk, 86.0)
    elif features["is_ip"] and features["keyword_count"] > 0:
        raw_risk = max(raw_risk, 88.0)

    final_risk = int(round(min(100.0, max(0.0, raw_risk))))

    # 5. Verdict Classification
    if final_risk > 70:
        verdict = "dangerous"
    elif final_risk > 30:
        verdict = "suspicious"
    else:
        verdict = "safe"

    # 6. Plain-language reason codes
    reasons = get_url_reasons(features, is_blocklisted=is_blocked)

    # 7. Action recommendations
    recommendations = []
    if verdict == "dangerous":
        recommendations.append("DO NOT click or open this link under any circumstances.")
        recommendations.append("Never enter your passwords, PIN, or OTP on this destination.")
        recommendations.append("Report this link to the National Cybercrime Reporting Portal (1930 / cybercrime.gov.in).")
    elif verdict == "suspicious":
        recommendations.append("Exercise extreme caution. Do not share financial or personal details.")
        recommendations.append("Verify directly using the organization's official website or customer care number.")
    else:
        recommendations.append("No immediate threats detected. Always verify that HTTPS remains active before entering sensitive info.")

    return {
        "url": url_str,
        "hostname": features["hostname"],
        "risk": final_risk,
        "verdict": verdict,
        "reasons": reasons,
        "recommendations": recommendations,
        "details": {
            "ml_probability": round(prob_phishing, 3),
            "is_ip_address": bool(features["is_ip"]),
            "has_https": bool(features["has_https"]),
            "is_shortened": bool(features["is_shortener"]),
            "is_lookalike_spoof": bool(features["is_lookalike"]),
            "targeted_brand": features.get("brand_hit"),
            "domain_entropy": features["domain_entropy"],
            "subdomain_count": features["num_subdomains"]
        }
    }

