import sys
import os
import unittest

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend"))

from app.database import init_db
from app.services.url_service import analyze_url
from app.services.text_service import analyze_text
from app.services.qr_service import analyze_qr_payload
from app.services.threat_intel import is_domain_in_blocklist, is_upi_in_blocklist

class TestCyberGuardPlatform(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        init_db()

    # 1. URL Analysis Tests
    def test_legitimate_url_safe(self):
        res = analyze_url("https://www.google.com")
        self.assertEqual(res["verdict"], "safe")
        self.assertLessEqual(res["risk"], 30)

    def test_phishing_spoof_url_dangerous(self):
        res = analyze_url("http://sbi-rewards-redeem-cash.top/claim-points")
        self.assertEqual(res["verdict"], "dangerous")
        self.assertGreater(res["risk"], 70)
        reasons = [r["code"] for r in res["reasons"]]
        self.assertTrue(any(code in reasons for code in ["LOOKALIKE_BRAND", "SUSPICIOUS_TLD", "SENSITIVE_KEYWORDS"]))

    def test_ip_based_url_flagged(self):
        res = analyze_url("http://192.168.1.50/sbi-netbanking-login/auth.php")
        self.assertEqual(res["verdict"], "dangerous")
        reasons = [r["code"] for r in res["reasons"]]
        self.assertIn("IP_HOSTED", reasons)

    # 2. Text / SMS Scam NLP Tests
    def test_legitimate_bank_alert(self):
        text = "Your a/c xx4321 was credited with Rs 2,500.00 on 04-Nov. Avl bal: Rs 18,450.00."
        res = analyze_text(text)
        self.assertEqual(res["verdict"], "safe")

    def test_electricity_scam_message(self):
        text = "Dear customer, your electricity power will be disconnected tonight at 9:30 PM. Call 9876543210 immediately."
        res = analyze_text(text)
        self.assertEqual(res["verdict"], "dangerous")
        self.assertGreater(res["risk"], 70)
        codes = [r["code"] for r in res["reasons"]]
        self.assertIn("ELECTRICITY_BILL_SCAM", codes)

    def test_kbc_lottery_scam(self):
        text = "Congratulations! You have won Rs 25,00,000 in KBC Lottery 2026. Send bank details and Rs 2500 processing fee."
        res = analyze_text(text)
        self.assertEqual(res["verdict"], "dangerous")
        codes = [r["code"] for r in res["reasons"]]
        self.assertIn("LOTTERY_FRAUD", codes)

    def test_otp_harvesting_detected(self):
        text = "Your debit card is blocked. Send 6-digit OTP to unblock card immediately."
        res = analyze_text(text)
        self.assertEqual(res["verdict"], "dangerous")
        codes = [r["code"] for r in res["reasons"]]
        self.assertIn("ASKS_OTP", codes)

    # 3. QR / Quishing & UPI Tests
    def test_upi_collect_fraud_qr(self):
        qr_str = "upi://pay?pa=refund.desk.sbi@ybl&pn=SBI%20Refund&am=4999&cu=INR&tn=Cashback%20Reward"
        res = analyze_qr_payload(qr_str)
        self.assertEqual(res["type"], "upi")
        self.assertIn(res["verdict"], ["suspicious", "dangerous"])
        codes = [r["code"] for r in res["reasons"]]
        self.assertIn("UPI_PAYMENT_WARNING", codes)

    def test_quishing_phishing_link_qr(self):
        qr_str = "http://paytm-kyc-update-verify.xyz/account/login"
        res = analyze_qr_payload(qr_str)
        self.assertEqual(res["type"], "url")
        self.assertEqual(res["verdict"], "dangerous")

    # 4. Threat Intel Blocklist Tests
    def test_blocklist_lookup(self):
        self.assertTrue(is_domain_in_blocklist("paytm-kyc-update.com"))
        self.assertTrue(is_upi_in_blocklist("refund.desk.sbi@ybl"))

if __name__ == "__main__":
    unittest.main()

