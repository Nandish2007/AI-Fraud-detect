# AI-Powered Cyber Fraud and Phishing Detection Platform for Citizens

[![Python](https://img.shields.io/badge/Python-3.11%2B%20%2F%203.14-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-ML%20Models-F7931E.svg)](https://scikit-learn.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()

> A citizen-first web and mobile-friendly cybersecurity platform that protects ordinary people from malicious URLs, fake banking SMS/emails, and QR code scams (**"Quishing"**). Designed with multilingual support (English, Hindi, Kannada, Tamil, Telugu), text-to-speech read aloud for elderly users, a live QR decoder, interactive scam awareness quiz, community threat feeds, and direct routing to India's **National Cybercrime Helpline 1930** and **cybercrime.gov.in**.

---

## 1. Problem Statement
Cyber fraud is rising at an unprecedented rate across India:
- **Banking Phishing & KYC Scams:** Fake SBI YONO, HDFC, and Paytm SMS panic citizens into entering netbanking passwords and OTPs.
- **Utility & Electricity Scams:** Messages threatening immediate power disconnection at 9:30 PM lure victims into calling private numbers and installing remote access apps.
- **QR Code Phishing ("Quishing") & UPI Frauds:** Fraudsters exploit the misconception that scanning a QR code or entering a UPI PIN is required to *receive* money, draining victims' bank accounts.
- **Language & Literacy Barriers:** Existing security tools are English-only, technical, and fail to explain *why* a link or message is dangerous in regional languages.

---

## 2. Key Objectives & Modules

| Module | Purpose & Capabilities |
| :--- | :--- |
| **URL Scanner** | Extracts 13 structural & domain features, runs Random Forest ML inference, detects typosquatting brand spoofs (e.g. `sbi-rewards.top`), checks WHOIS/entropy, and queries live blocklists. |
| **QR Code Scanner (Anti-Quishing)** | Live camera scanning via `html5-qrcode` + image file upload. Safely decodes payloads without auto-opening. Differentiates UPI requests and warns: *"You NEVER need to enter UPI PIN to receive money!"* |
| **SMS/Email Analyzer** | Multilingual NLP model (TF-IDF + Logistic Regression) trained on genuine alerts vs. fraud messages (Electricity cuts, KBC Lotteries, OTP theft, Digital Arrest extortion). |
| **Multilingual i18n** | Full UI and backend reason code translation across **English**, **हिन्दी (Hindi)**, **ಕನ್ನಡ (Kannada)**, **தமிழ் (Tamil)**, and **తెలుగు (Telugu)** with persistent language preferences. |
| **Voice / Read-Aloud (TTS)** | Native Web Speech API synthesizes spoken warnings for elderly, visually impaired, or low-literacy citizens. |
| **Scam Reporting Feed** | Citizens report new fraudulent links, numbers, or UPI IDs to update the community blocklist. |
| **Awareness Hub & Quiz** | Detailed breakdown of top 5 Indian scams and a 5-question interactive quiz that certifies "Cyber Aware Citizens". |
| **Admin Portal** | Live telemetry, report moderation queue, dynamic blocklist management, and 1-click ML model retraining. |

---

## 3. System Architecture

```
User (Browser / Mobile)
        │
   React 18 Frontend (Vite + Tailwind CSS)
   ├── i18n Multilingual Switcher (en, hi, kn, ta, te)
   ├── QR Scanner Engine (Camera & File upload)
   └── Web Speech API (Voice Read-Aloud)
        │
        ▼ REST API (Port 8000)
   FastAPI Backend
   ├── URL Analysis Service (13 Features + Random Forest ML)
   ├── Text Analysis Service (TF-IDF + NLP Model + Regex Triggers)
   ├── QR & UPI Service (Payload Parsing & Quishing Protection)
   ├── Threat Intelligence Engine (Domain, UPI & Phone Blocklists)
   └── SQLite Database (Users, Scans, Reports, Blocklist, Tips)
```

---

## 4. Machine Learning Methodology

### A. URL Model Features (13 Dimension Vector)
1. `url_length`: Overall character count
2. `num_dots`: Dot count in hostname and path
3. `num_hyphens`: Hyphen count (heavily used in phishing lookalikes)
4. `num_at`: `@` symbol check (credential masking)
5. `num_digits`: Digit frequency in domain
6. `is_ip`: Detects direct IP addressing (e.g., `192.168.1.50` or `185.220.101.5`)
7. `has_https`: Validates encryption protocol
8. `num_subdomains`: Depth of subdomain tree
9. `is_shortener`: Identifies services like `bit.ly`, `tinyurl.com`, `rb.gy`
10. `keyword_count`: Suspicious tokens (`kyc`, `yono`, `verify`, `reward`, `blocked`)
11. `has_suspicious_tld`: Disposable TLDs (`.xyz`, `.top`, `.club`, `.buzz`, `.cfd`)
12. `is_lookalike`: Typosquatting of brands (`sbi`, `hdfc`, `paytm`, `aadhaar`, `amazon`)
13. `domain_entropy`: Shannon entropy measuring algorithmic randomness

### B. Final Risk Formula
$$\text{Risk Score} = 0.50 \times \text{ML}_{\text{prob}} + 0.25 \times \text{Blocklist}_{\text{hit}} + 0.15 \times \text{Domain}_{\text{risk}} + 0.10 \times \text{Structural}_{\text{risk}}$$

- **0 – 30:** 🟢 **SAFE (सुरक्षित / ಸುರಕ್ಷಿತ)**
- **31 – 70:** 🟡 **SUSPICIOUS (संदिग्ध / ಅನುಮಾನಾಸ್ಪದ)**
- **71 – 100:** 🔴 **DANGEROUS (खतरनाक / ಅಪಾಯಕಾರಿ)**

---

## 5. Quick Start & Execution

### Prerequisites
- Python 3.10+ (or Python 3.14)
- Node.js v18+ and npm

### Method 1: Using Launcher Batch Files (Windows)
Double-click:
```bash
start_all.bat
```
Or start individually:
1. `start_backend.bat` (Starts FastAPI on `http://localhost:8000`)
2. `start_frontend.bat` (Starts React on `http://localhost:5173`)

### Method 2: Manual Terminal Commands

#### 1. Setup Backend:
```bash
# Set PYTHONPATH and train ML models
python backend/ml/train_models.py

# Run unit tests
python -m unittest tests/test_platform.py

# Launch FastAPI server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Setup Frontend:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your web browser.

---

## 6. Testing & Validation
Run automated unit and integration tests across all modules:
```bash
python -m unittest tests/test_platform.py
```
**Test Results:**
```
Ran 10 tests in 2.381s
OK (All unit tests for URL detection, Text NLP, Quishing & UPI fraud passed)
```

---

## 7. Viva & Academic Review FAQs

**Q1: Why use Machine Learning instead of just blocklists?**
> Blocklists are purely reactive and cannot detect zero-day phishing sites created 10 minutes ago. Machine learning generalizes patterns (entropy, brand lookalikes, subdomain depth, keyword combinations) to identify never-before-seen malicious URLs.

**Q2: Why is Recall more critical than Precision in cyber fraud detection?**
> A false positive (flagging a safe site as suspicious) only causes a brief second of caution. A false negative (missing an actual phishing scam) can lead to a citizen losing their entire life savings or pension. Therefore, models are calibrated to maximize Recall.

**Q3: How does the QR scanner prevent "Quishing" attacks?**
> Traditional scanners automatically open scanned links in the browser, triggering malicious payloads or fake UPI payments. Our scanner decodes the QR string in isolation, analyzes the payload on the server, extracts the payee/domain information, and gives a safety verdict *before* any link is opened.

**Q4: How does the system handle regional Indian languages?**
> The backend outputs standardized diagnostic codes (e.g., `ASKS_OTP`, `ELECTRICITY_BILL_SCAM`, `LOOKALIKE_BRAND`). The frontend's `react-i18next` engine maps these reason codes to localized, culturally accurate warning messages in Hindi, Kannada, Tamil, and Telugu.

