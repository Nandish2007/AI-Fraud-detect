from urllib.parse import urlparse
import re
from app.database import get_db

def is_domain_in_blocklist(domain_or_url: str) -> bool:
    """Check if domain or host is present in the blocklist table."""
    try:
        clean = domain_or_url.strip()
        if not clean.startswith(("http://", "https://")):
            clean = "http://" + clean
        parsed = urlparse(clean)
        hostname = (parsed.hostname or clean).lower()
    except Exception:
        hostname = domain_or_url.lower().strip()

    conn = get_db()
    cursor = conn.cursor()
    # Check exact match or subdomain match
    cursor.execute("""
        SELECT item FROM blocklist 
        WHERE category = 'domain' AND (? = item OR ? LIKE '%.' || item)
    """, (hostname, hostname))
    row = cursor.fetchone()
    conn.close()
    return bool(row)

def is_upi_in_blocklist(vpa: str) -> bool:
    """Check if UPI virtual payment address is flagged."""
    if not vpa:
        return False
    vpa_clean = vpa.lower().strip()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT item FROM blocklist WHERE category = 'upi' AND item = ?", (vpa_clean,))
    row = cursor.fetchone()
    conn.close()
    return bool(row)

def is_phone_in_blocklist(phone: str) -> bool:
    """Check if phone number is on the scam report list."""
    if not phone:
        return False
    # Strip spaces and formatting
    clean_digits = re.sub(r"[^\d+]", "", phone)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT item FROM blocklist 
        WHERE category = 'phone' AND (? LIKE '%' || item OR item LIKE '%' || ?)
    """, (clean_digits, clean_digits))
    row = cursor.fetchone()
    conn.close()
    return bool(row)

def add_to_blocklist(item: str, category: str, source: str = "community") -> bool:
    """Add new confirmed scam indicator to blocklist."""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR IGNORE INTO blocklist (item, category, source, added_at)
            VALUES (?, ?, ?, datetime('now'))
        """, (item.lower().strip(), category, source))
        conn.commit()
        conn.close()
        return True
    except Exception:
        return False

