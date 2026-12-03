import sqlite3
import json
import os
from datetime import datetime

DB_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "cyber_guard.db")
BLOCKLIST_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "blocklist.json")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        language TEXT DEFAULT 'en',
        role TEXT DEFAULT 'citizen',
        created_at TEXT NOT NULL
    )
    """)

    # Scans table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        scan_type TEXT NOT NULL, -- 'url', 'qr', 'text'
        input_target TEXT NOT NULL,
        verdict TEXT NOT NULL, -- 'safe', 'suspicious', 'dangerous'
        risk_score INTEGER NOT NULL,
        reasons_json TEXT NOT NULL,
        details_json TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # Scam Reports table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        target TEXT NOT NULL,
        category TEXT NOT NULL, -- 'fake_bank', 'lottery', 'electricity', 'kyc', 'job_scam', 'other'
        description TEXT,
        status TEXT DEFAULT 'pending', -- 'pending', 'verified_scam', 'rejected'
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # Threat Intelligence Blocklist table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS blocklist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item TEXT UNIQUE NOT NULL,
        category TEXT NOT NULL, -- 'domain', 'upi', 'phone'
        source TEXT DEFAULT 'community',
        added_at TEXT NOT NULL
    )
    """)

    # Awareness Tips & Knowledge Base table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS awareness_tips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        content TEXT NOT NULL,
        icon TEXT NOT NULL,
        helpline_action TEXT
    )
    """)

    conn.commit()

    # Seed blocklist from data/blocklist.json if empty
    cursor.execute("SELECT COUNT(*) FROM blocklist")
    if cursor.fetchone()[0] == 0 and os.path.exists(BLOCKLIST_FILE):
        try:
            with open(BLOCKLIST_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                now_str = datetime.utcnow().isoformat()
                for domain in data.get("domains", []):
                    cursor.execute("INSERT OR IGNORE INTO blocklist (item, category, source, added_at) VALUES (?, ?, ?, ?)",
                                   (domain.lower(), "domain", "threat_feed", now_str))
                for upi in data.get("upi_vpans", []):
                    cursor.execute("INSERT OR IGNORE INTO blocklist (item, category, source, added_at) VALUES (?, ?, ?, ?)",
                                   (upi.lower(), "upi", "threat_feed", now_str))
                for phone in data.get("scam_phone_numbers", []):
                    cursor.execute("INSERT OR IGNORE INTO blocklist (item, category, source, added_at) VALUES (?, ?, ?, ?)",
                                   (phone, "phone", "threat_feed", now_str))
                conn.commit()
        except Exception as e:
            print(f"Error seeding blocklist: {e}")

    # Seed Awareness Tips if empty
    cursor.execute("SELECT COUNT(*) FROM awareness_tips")
    if cursor.fetchone()[0] == 0:
        seed_tips = [
            (
                "Fake Electricity Bill Disconnection Scam",
                "Utility Scam",
                "Scammers send SMS messages stating your power connection will be disconnected tonight at 9:30 PM due to an unpaid bill. They ask you to call a personal mobile number. Real power companies (BESCOM, TNEB, Tata Power) never send personal phone numbers for bill payments.",
                "zap",
                "Always pay bills solely through the official board portal or authorized apps like BBPS."
            ),
            (
                "The UPI 'Receive Money' Scam",
                "Payment Scam",
                "Golden Rule: You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money. Entering your UPI PIN always DEDUCTS money from your bank account. Scammers send 'collect requests' claiming it's cashback or refund.",
                "qr-code",
                "If anyone asks you to scan a QR code or enter your UPI PIN to get money, it is 100% a scam."
            ),
            (
                "Fake Bank KYC / PAN Linking Scams",
                "Banking Scam",
                "Fraudsters send urgent SMS with shortened links (bit.ly/sbi-yono) claiming your bank account or debit card will be blocked if KYC isn't completed within 24 hours. Banks never send shortened links asking for netbanking credentials or OTP.",
                "shield-alert",
                "Contact your branch directly or use the official bank app installed from Play Store/App Store."
            ),
            (
                "Digital Arrest & Fake Police Notice",
                "Extortion Scam",
                "Scammers impersonate CBI, Mumbai Police, or FedEx customs officers via WhatsApp video call in fake uniforms, threatening immediate arrest for money laundering or illegal parcels. The Supreme Court and Indian Police have clarified there is NO such legal procedure as 'Digital Arrest'.",
                "alert-triangle",
                "Immediately disconnect the call and dial National Cybercrime Helpline 1930."
            ),
            (
                "Part-Time Telegram / Rating Job Scam",
                "Task Scam",
                "Victims are offered Rs 3,000 to Rs 8,000 daily for liking YouTube videos or rating hotels. Initially, small payouts (Rs 200-500) are made to win trust. Later, victims are lured into 'prepaid investment tasks' where they lose lakhs.",
                "briefcase",
                "Legitimate companies never ask you to deposit money in order to work or release earned salary."
            )
        ]
        cursor.executemany("""
            INSERT INTO awareness_tips (title, category, content, icon, helpline_action)
            VALUES (?, ?, ?, ?, ?)
        """, seed_tips)
        conn.commit()

    conn.close()

