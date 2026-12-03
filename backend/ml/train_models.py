import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score, recall_score, f1_score
from feature_extraction import extract_url_features, get_url_feature_vector

# 1. Comprehensive Training Dataset for URL Detection
BENCHMARK_LEGIT_URLS = [
    "https://www.google.com", "https://www.youtube.com", "https://www.facebook.com",
    "https://en.wikipedia.org/wiki/Main_Page", "https://www.amazon.in",
    "https://www.flipkart.com", "https://www.onlinesbi.sbi", "https://netbanking.hdfcbank.com",
    "https://www.icicibank.com", "https://www.axisbank.com", "https://paytm.com",
    "https://uidai.gov.in", "https://incometax.gov.in", "https://www.irctc.co.in",
    "https://www.india.gov.in", "https://cybercrime.gov.in", "https://github.com",
    "https://stackoverflow.com", "https://www.microsoft.com", "https://www.apple.com",
    "https://www.reddit.com", "https://www.netflix.com/in", "https://www.spotify.com",
    "https://www.bbc.com/news", "https://timesofindia.indiatimes.com", "https://www.ndtv.com",
    "https://www.thehindu.com", "https://www.canarabank.com", "https://bankofbaroda.in",
    "https://www.airtel.in", "https://www.jio.com", "https://www.zomato.com",
    "https://www.swiggy.com", "https://www.myntra.com", "https://www.tatacliq.com",
    "https://support.google.com/accounts/answer/41078", "https://aws.amazon.com/console",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript", "https://pypi.org/project/fastapi/",
    "https://fastapi.tiangolo.com/tutorial/first-steps/", "https://react.dev/learn",
    "https://tailwindcss.com/docs/installation", "https://archive.org",
    "https://www.sciencedirect.com", "https://www.nih.gov", "https://www.who.int"
]

BENCHMARK_PHISHING_URLS = [
    "http://192.168.1.50/sbi-netbanking-login/auth.php",
    "http://paytm-kyc-update-verify.xyz/account/login",
    "http://sbi-rewards-redeem-cash.top/claim-points",
    "https://hdfc-netbanking-secure-portal.click/verify-otp",
    "http://icici-urgent-kyc-pan-update.cfd/index.html",
    "http://electric-bill-ebill-disconnection.online/pay",
    "https://pancard-aadhaar-link-free-now.site/form.php",
    "http://free-recharge-jio-5g-offer.buzz/claim",
    "http://axis-rewards-points-gift.club/login",
    "http://income-tax-refund-approved-claim.top/auth",
    "http://lottery-kbc-official-winner.vip/claim-prize",
    "http://telegram-parttime-job-daily-income.online/register",
    "http://amazon-gift-winner-2025.info/claim",
    "http://flipkart-big-billion-bonus-card.xyz/redeem",
    "http://185.220.101.5/banking/sbi/login.html",
    "http://verify-aadhaar-otp-immediately.click/step1",
    "http://kotak-bank-kyc-suspended-action.online/login",
    "http://bit.ly/3xFakeBankLoginVerifyNow",
    "http://tinyurl.com/sbi-urgent-card-block-unfreeze",
    "http://rb.gy/99fake-electric-bill-payment-desk",
    "http://cutt.ly/kyc-aadhaar-pan-update-link",
    "http://secure-login-bank-india.xyz/netbanking",
    "http://airtel-5g-sim-upgrade-free-gift.top/verify",
    "http://bsnl-kyc-verification-desk.buzz/support",
    "http://bhim-upi-cashback-voucher-claim.site/collect",
    "http://phonepe-rewards-scratch-card.monster/redeem",
    "http://gpay-festive-cash-reward.cfd/claim5000",
    "http://digital-arrest-cbi-cyber-cell-notice.xyz/court-summons",
    "http://customs-parcel-clearance-fee-urgent.online/pay",
    "http://fedex-package-held-customs-duty.top/tracking"
]

def train_url_model():
    print("Extracting features for URL model training...")
    X = []
    y = []

    # Safe URLs (label 0)
    for url in BENCHMARK_LEGIT_URLS:
        feats = extract_url_features(url)
        vec = get_url_feature_vector(feats)
        X.append(vec)
        y.append(0)

    # Phishing URLs (label 1)
    for url in BENCHMARK_PHISHING_URLS:
        feats = extract_url_features(url)
        vec = get_url_feature_vector(feats)
        X.append(vec)
        y.append(1)

    X = np.array(X)
    y = np.array(y)

    print(f"URL dataset size: {len(X)} samples ({np.sum(y == 0)} legitimate, {np.sum(y == 1)} phishing)")

    # Train Random Forest with balanced class weights
    clf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42, class_weight="balanced")
    clf.fit(X, y)

    y_pred = clf.predict(X)
    acc = accuracy_score(y, y_pred)
    rec = recall_score(y, y_pred)
    f1 = f1_score(y, y_pred)
    print(f"URL Model Fit -> Accuracy: {acc*100:.1f}%, Recall: {rec*100:.1f}%, F1: {f1*100:.1f}%")

    model_path = os.path.join(os.path.dirname(__file__), "url_model.joblib")
    joblib.dump(clf, model_path)
    print(f"Saved URL model to {model_path}")
    return clf

# 2. Comprehensive Dataset for Text (SMS/Email/WhatsApp) Detection
TEXT_TRAINING_DATA = [
    # Legitimate Communications (label 0)
    ("Dear customer, your SBI account ending 4321 was credited with Rs 2,500.00 on 12-Nov. Ref no 348271.", 0),
    ("Your OTP for Swiggy order delivery is 482194. Do not share this with anyone except delivery partner.", 0),
    ("Hi Rohit, are you joining the meeting at 4 PM on Google Meet? Here is the calendar link.", 0),
    ("Your electricity bill for the month of October is Rs 1,420. Due date is 25th Nov. Pay via BESCOM portal.", 0),
    ("Your Amazon package has been shipped via ATS. Expected delivery tomorrow by 8 PM.", 0),
    ("HDFC Bank Alert: Rs 500.00 debited from a/c xx7890 at STARBUCKS on 04-Nov-2026. Avl bal: Rs 42,300.", 0),
    ("Team meeting rescheduled to tomorrow 10:30 AM in Conference Room B.", 0),
    ("Welcome to ICICI Internet Banking. Your password has been changed successfully.", 0),
    ("IRCTC e-Ticketing: PNR 4234589012, Train 12626 KERALA EXPRESS, Confirmed B2-34. Happy Journey!", 0),
    ("Your Airtel recharge of Rs 299 is successful. Unlimited calls + 1.5GB/day data valid for 28 days.", 0),
    ("Project review documentation has been uploaded to the university portal. Please verify your submission.", 0),
    ("Dear user, please find attached the monthly statement for your credit card ending 9912.", 0),
    ("Your appointment with Dr. Sharma is confirmed for Saturday 11:30 AM at Apollo Clinic.", 0),

    # Scam / Phishing Messages (label 1)
    ("Dear SBI user, your YONO account has been suspended due to pending KYC. Click http://bit.ly/sbi-kyc to update immediately.", 1),
    ("URGENT: Your electricity power will be disconnected tonight at 9:30 PM because previous bill was not updated. Call electricity officer at 9876543210 immediately.", 1),
    ("Congratulations! Your mobile number won Rs 25,00,000 in KBC Lottery 2026. Send your bank details and Rs 2500 processing fee to claim.", 1),
    ("Dear customer, your ICICI debit card is blocked. Send 6-digit OTP sent to your phone to unblock card immediately.", 1),
    ("Work from home! Earn Rs 3,000 to Rs 8,000 daily by liking YouTube videos and rating hotels on Telegram. No experience needed.", 1),
    ("Income Tax Department: Your refund of Rs 15,480 has been approved. Submit your bank account number and OTP at http://incometax-refund.top", 1),
    ("Your HDFC credit card reward points worth Rs 9,850 are expiring today. Redeem cash now at http://hdfc-rewards-cash.xyz", 1),
    ("ALERT: CBI / Cyber Crime Cell has issued an arrest warrant against your Aadhaar for illegal money laundering. Click to join digital court inquiry.", 1),
    ("Dear customer, your PAN card is not linked with SBI account. Account will be blocked in 24 hours. Update PAN: http://tinyurl.com/sbi-pan-link", 1),
    ("Part-time job offer: Earn 5000 Rs everyday in 2 hours on WhatsApp. Click link to contact HR manager now.", 1),
    ("Prize alert! You have won iPhone 16 Pro in Diwali Lucky Draw. Pay courier delivery fee Rs 499 via UPI to claim.", 1),
    ("FedEx Courier: Your parcel containing drugs and passports has been seized by customs at Mumbai airport. Call police immediately to avoid arrest.", 1),
    ("Dear customer, share OTP 8921 to verify your Paytm wallet KYC or your wallet balance will be frozen permanently.", 1),
    ("Pre-approved personal loan of Rs 5,00,000 at 0% interest without CIBIL score. Download APK file and enter your netbanking login.", 1),
    
    # Multilingual / Hinglish Scam Samples
    ("Aapka bijli connection aaj raat 9 baje kat diya jayega kyuki pichla bill update nahi hua. Turant call kare 9876543210.", 1),
    ("Aapke bank khate me KYC update na hone par account block ho jayega. Turant diye gaye link par jakar PAN verify kare.", 1),
    ("Badhai ho! Aapne KBC me 25 lakh rupaye jeete hai. Inaami rashi pane ke liye turant call kare.", 1),
    ("Ghar baithe part-time job se daily 2000-5000 kamaye. Telegram group join karne ke liye link par click kare.", 1),
    ("Namaskara, nimma bank khateya KYC suspend aagide. YONO app link click maadi turanta update maadi.", 1),
    ("Ungal bank kanakkil KYC mudikkavillai endral suspend seiyapadum. Udane link click seiyavum.", 1),
    ("Mee bank account KYC update cheyandi, lekapothe 24 gantallo block avtundi.", 1)
]

def train_text_model():
    print("Training Text NLP Scam Detection Model...")
    texts = [item[0] for item in TEXT_TRAINING_DATA]
    labels = [item[1] for item in TEXT_TRAINING_DATA]

    # Pipeline with TF-IDF and Logistic Regression
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), lowercase=True, max_features=1000)),
        ("clf", LogisticRegression(class_weight="balanced", random_state=42))
    ])

    pipeline.fit(texts, labels)

    y_pred = pipeline.predict(texts)
    acc = accuracy_score(labels, y_pred)
    rec = recall_score(labels, y_pred)
    f1 = f1_score(labels, y_pred)
    print(f"Text Model Fit -> Accuracy: {acc*100:.1f}%, Recall: {rec*100:.1f}%, F1: {f1*100:.1f}%")

    model_path = os.path.join(os.path.dirname(__file__), "text_model.joblib")
    joblib.dump(pipeline, model_path)
    print(f"Saved Text model to {model_path}")
    return pipeline

if __name__ == "__main__":
    train_url_model()
    train_text_model()
    print("All models trained and exported successfully!")

