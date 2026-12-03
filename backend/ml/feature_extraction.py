import math
import re
from urllib.parse import urlparse

# Well-known brands frequently targeted by Indian phishing & quishing scams
TARGETED_BRANDS = [
    "sbi", "hdfc", "icici", "axis", "pnb", "bob", "kotak", "canara", "paytm",
    "phonepe", "gpay", "googlepay", "bhim", "aadhaar", "uidai", "incometax",
    "epfo", "irctc", "amazon", "flipkart", "jio", "airtel", "vi", "bsnl", "netflix"
]

# Legitimate exact domains of targeted brands
LEGITIMATE_BRAND_DOMAINS = {
    "sbi": ["onlinesbi.sbi", "sbi.co.in", "statebankofindia.com"],
    "hdfc": ["hdfcbank.com", "hdfc.com"],
    "icici": ["icicibank.com"],
    "axis": ["axisbank.com"],
    "kotak": ["kotak.com"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "gpay": ["pay.google.com", "google.com"],
    "googlepay": ["pay.google.com", "google.com"],
    "aadhaar": ["uidai.gov.in"],
    "uidai": ["uidai.gov.in"],
    "incometax": ["incometax.gov.in", "tin-nsdl.com"],
    "irctc": ["irctc.co.in"],
    "amazon": ["amazon.in", "amazon.com"],
    "flipkart": ["flipkart.com"],
    "jio": ["jio.com"],
    "airtel": ["airtel.in", "airtel.com"]
}

# Known URL shorteners often abused in SMS/WhatsApp phishing
URL_SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "buff.ly", "ow.ly",
    "rb.gy", "cutt.ly", "shorturl.at", "tiny.cc", "v.gd"
]

SUSPICIOUS_KEYWORDS = [
    "login", "signin", "verify", "verification", "kyc", "update", "bank",
    "account", "secure", "security", "wallet", "blocked", "suspended",
    "unblock", "reward", "points", "prize", "winner", "lottery", "claim",
    "bonus", "free", "refund", "recharge", "bill", "electric", "disconnection",
    "aadhaar", "pan", "otp", "pin", "credential", "gift", "cashback"
]

SUSPICIOUS_TLDS = [
    ".xyz", ".top", ".club", ".buzz", ".site", ".online", ".work", ".live",
    ".vip", ".cfd", ".click", ".icu", ".rest", ".fit", ".space", ".monster"
]

def calculate_entropy(s: str) -> float:
    """Calculate Shannon entropy of a string (higher means more random/generated)."""
    if not s:
        return 0.0
    prob = [float(s.count(c)) / len(s) for c in dict.fromkeys(s)]
    return -sum(p * math.log2(p) for p in prob)

def is_ip_address(domain: str) -> bool:
    """Check if host is an IPv4 or IPv6 address."""
    clean = domain.split(":")[0]
    ipv4_pattern = r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$"
    return bool(re.match(ipv4_pattern, clean))

def extract_url_features(url_str: str) -> dict:
    """Extract tabular statistical and structural features from a URL."""
    url = url_str.strip()
    if not url.startswith(("http://", "https://", "ftp://")):
        url = "http://" + url

    parsed = urlparse(url)
    hostname = (parsed.hostname or "").lower()
    path = parsed.path or ""
    query = parsed.query or ""
    full_path = path + ("?" + query if query else "")

    # Basic counts
    url_len = len(url_str)
    num_dots = url_str.count(".")
    num_hyphens = url_str.count("-")
    num_at = url_str.count("@")
    num_digits = sum(c.isdigit() for c in url_str)
    num_subdomains = max(0, len(hostname.split(".")) - 2) if not is_ip_address(hostname) else 0

    # Security indicators
    has_https = 1 if parsed.scheme == "https" else 0
    is_ip = 1 if is_ip_address(hostname) else 0
    is_shortener = 1 if any(shortener in hostname for shortener in URL_SHORTENERS) else 0

    # Suspicious keywords in domain + path
    lower_full = (hostname + full_path).lower()
    keyword_count = sum(1 for kw in SUSPICIOUS_KEYWORDS if kw in lower_full)

    # Suspicious TLD
    has_suspicious_tld = 1 if any(hostname.endswith(tld) for tld in SUSPICIOUS_TLDS) else 0

    # Lookalike Brand Check (brand name present in non-official domain)
    is_lookalike = 0
    brand_hit = None
    for brand in TARGETED_BRANDS:
        if brand in hostname:
            legit_domains = LEGITIMATE_BRAND_DOMAINS.get(brand, [])
            # If not ending with one of the genuine domain names, it's a lookalike!
            if not any(hostname == ld or hostname.endswith("." + ld) for ld in legit_domains):
                is_lookalike = 1
                brand_hit = brand
                break

    # Domain entropy
    domain_entropy = calculate_entropy(hostname)

    return {
        "url_length": url_len,
        "num_dots": num_dots,
        "num_hyphens": num_hyphens,
        "num_at": num_at,
        "num_digits": num_digits,
        "is_ip": is_ip,
        "has_https": has_https,
        "num_subdomains": num_subdomains,
        "is_shortener": is_shortener,
        "keyword_count": keyword_count,
        "has_suspicious_tld": has_suspicious_tld,
        "is_lookalike": is_lookalike,
        "brand_hit": brand_hit,
        "domain_entropy": round(domain_entropy, 3),
        "hostname": hostname,
        "path": full_path
    }

def get_url_feature_vector(features: dict) -> list:
    """Return ordered numerical vector for scikit-learn models."""
    return [
        features["url_length"],
        features["num_dots"],
        features["num_hyphens"],
        features["num_at"],
        features["num_digits"],
        features["is_ip"],
        features["has_https"],
        features["num_subdomains"],
        features["is_shortener"],
        features["keyword_count"],
        features["has_suspicious_tld"],
        features["is_lookalike"],
        features["domain_entropy"]
    ]

def get_url_reasons(features: dict, is_blocklisted: bool = False) -> list:
    """Generate human-readable reason codes for frontend i18n translation."""
    reasons = []

    if is_blocklisted:
        reasons.append({
            "code": "KNOWN_PHISHING_DOMAIN",
            "severity": "high",
            "message": "Domain is flagged on verified cyber threat blocklists."
        })

    if features["is_lookalike"]:
        brand_name = features.get("brand_hit", "targeted brand").upper()
        reasons.append({
            "code": "LOOKALIKE_BRAND",
            "severity": "high",
            "message": f"Spoofs popular brand '{brand_name}' using an unauthorized domain."
        })

    if features["is_ip"]:
        reasons.append({
            "code": "IP_HOSTED",
            "severity": "high",
            "message": "URL points directly to an IP address instead of an authenticated domain name."
        })

    if features["is_shortener"]:
        reasons.append({
            "code": "SHORTENED_URL",
            "severity": "medium",
            "message": "URL is hidden behind a shortener (common in phishing SMS/WhatsApp)."
        })

    if features["has_suspicious_tld"]:
        reasons.append({
            "code": "SUSPICIOUS_TLD",
            "severity": "medium",
            "message": "Uses top-level domain frequently associated with disposable fraud sites."
        })

    if features["keyword_count"] >= 2:
        reasons.append({
            "code": "SENSITIVE_KEYWORDS",
            "severity": "medium",
            "message": "Contains deceptive keywords like 'verify', 'kyc', 'login', or 'reward'."
        })

    if features["num_subdomains"] >= 3:
        reasons.append({
            "code": "EXCESSIVE_SUBDOMAINS",
            "severity": "medium",
            "message": "Unusually deep subdomain hierarchy used to mask the actual host."
        })

    if features["domain_entropy"] > 4.2:
        reasons.append({
            "code": "HIGH_ENTROPY",
            "severity": "low",
            "message": "Domain name shows high algorithmic randomness typical of bot-generated domains."
        })

    if features["has_https"] == 0:
        reasons.append({
            "code": "MISSING_HTTPS",
            "severity": "low",
            "message": "Connection is unencrypted (HTTP); legitimate banking/payment portals enforce HTTPS."
        })

    if not reasons:
        reasons.append({
            "code": "NO_OBVIOUS_INDICATORS",
            "severity": "safe",
            "message": "No recognized phishing patterns, brand impersonations, or anomalies detected."
        })

    return reasons

