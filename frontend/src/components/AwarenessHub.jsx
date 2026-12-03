import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Zap, QrCode, ShieldAlert, AlertTriangle, Briefcase,
  PhoneCall, CheckCircle, XCircle, Award, ExternalLink
} from 'lucide-react';

const SCAM_CARDS = [
  {
    id: 'electricity',
    title: 'Electricity Bill Disconnection Scam',
    category: 'Utility Bill Fraud',
    icon: Zap,
    color: 'from-amber-500 to-orange-600',
    description: 'Fraudsters send urgent SMS warning that power supply will be cut off tonight at 9:30 PM due to an unpaid bill. They trick victims into calling a private mobile number and downloading screen-sharing apps (AnyDesk, TeamViewer).',
    redFlags: [
      'Claims electricity will be cut off tonight at 9:30 PM',
      'Asks you to call a private 10-digit mobile number',
      'Demands urgent token payment (Rs 10 or Rs 100) through an APK app'
    ],
    protection: 'Electricity boards never send personal mobile numbers. Always pay through official utility portals or BBPS.'
  },
  {
    id: 'upi',
    title: 'UPI "Receive Money / Cashback" Scam',
    category: 'Payment QR Fraud',
    icon: QrCode,
    color: 'from-blue-600 to-indigo-700',
    description: 'Scammers send QR codes or collect requests on Google Pay/PhonePe/Paytm claiming you won a cashback or prize. The moment you enter your UPI PIN, money is debited from your account.',
    redFlags: [
      'Told that you will receive money after scanning a QR code',
      'Asked to enter UPI PIN to receive cashback or lottery',
      'Screen shows "PAY" or "COLLECT" request instead of credit'
    ],
    protection: 'Golden Rule: You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money. UPI PIN is only for sending money!'
  },
  {
    id: 'kyc',
    title: 'Fake Bank KYC & SIM Card Deactivation',
    category: 'Banking Phishing',
    icon: ShieldAlert,
    color: 'from-rose-600 to-red-700',
    description: 'Victims receive messages that their SBI YONO, HDFC, or Paytm account is suspended due to pending KYC or PAN link. A shortened link leads to a clone website that captures netbanking passwords and OTP.',
    redFlags: [
      'Urgent 24-hour deadline before account or SIM card block',
      'Shortened links like bit.ly/sbi-kyc or weird domains (.xyz, .top)',
      'Asks for login credentials, debit card CVV, and OTP'
    ],
    protection: 'Banks never send third-party SMS links for KYC. Update KYC only in person at your branch or via verified official banking apps.'
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest & Fake Police Extortion',
    category: 'Video Call Extortion',
    icon: AlertTriangle,
    color: 'from-purple-600 to-indigo-900',
    description: 'Scammers dress in fake police or customs uniforms on Skype/WhatsApp video calls. They claim an illegal parcel with drugs/passports was seized in your name and place you under fake "Digital Arrest".',
    redFlags: [
      'Callers in police/CBI uniforms demanding continuous video call',
      'Claims you are under "Digital Arrest" by Supreme Court or CBI',
      'Demands transferring money to "Secret RBI Verification Account"'
    ],
    protection: 'Indian Police, CBI, and the Supreme Court confirm that "Digital Arrest" does NOT exist in Indian law. Hang up immediately and dial 1930.'
  },
  {
    id: 'job',
    title: 'Telegram Part-Time / Video Rating Scam',
    category: 'Prepaid Task Fraud',
    icon: Briefcase,
    color: 'from-emerald-600 to-teal-700',
    description: 'Citizens are lured with offers to earn Rs 3,000 to Rs 8,000 daily by simply liking YouTube videos or rating hotels on Google Maps. After small initial payouts (Rs 150-300), victims are pressured to invest lakhs in "VIP crypto tasks".',
    redFlags: [
      'Offers high daily earnings for effortless tasks (liking videos)',
      'Operated through anonymous Telegram groups with fake payment screenshots',
      'Requires you to deposit your own money to unlock your salary'
    ],
    protection: 'Legitimate employers never ask candidates to deposit money to work or release earned wages.'
  }
];

export default function AwarenessHub({ onStartQuiz }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <span className="text-xs uppercase tracking-widest font-extrabold text-blue-400 bg-blue-900/50 px-3 py-1 rounded-full inline-block mb-3 border border-blue-400/30">
            Citizen Fraud Defense Guide
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
            Learn the Red Flags. Outsmart Cyber Criminals.
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            Cyber frauds in India exploit fear, urgency, and false promises of lottery rewards.
            Recognize the five most widespread scam patterns and learn how to protect your family's hard-earned savings.
          </p>

          <button
            onClick={onStartQuiz}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 active:scale-95 text-white font-bold px-6 py-3 rounded-xl transition shadow-lg shadow-blue-500/30"
          >
            <Award className="w-5 h-5" />
            <span>Test Your Knowledge with Safety Quiz</span>
          </button>
        </div>
      </div>

      {/* Top 5 Scam Cards */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span>Top 5 Cyber Frauds in India (Explained in Plain Language)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SCAM_CARDS.map((scam) => {
            const Icon = scam.icon;
            return (
              <div
                key={scam.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`p-4 bg-gradient-to-r ${scam.color} text-white flex items-center gap-3`}>
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold tracking-wider uppercase text-white/80 block">
                        {scam.category}
                      </span>
                      <h4 className="font-bold text-base leading-tight">
                        {scam.title}
                      </h4>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {scam.description}
                    </p>

                    <div>
                      <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block mb-2">
                        Common Red Flags:
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {scam.redFlags.map((flag, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                            <span>{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/70 border-t border-emerald-100 flex items-start gap-2 text-xs text-emerald-900">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Safe Action:</strong>
                    <span>{scam.protection}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Emergency Guidance Step-by-Step */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-rose-400">
          <PhoneCall className="w-5 h-5" />
          <span>What to Do If You Lost Money (The Golden Hour Protocol)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs leading-relaxed text-slate-300">
          <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-blue-400 font-extrabold text-sm block mb-1">STEP 1: Call 1930 Immediately</span>
            Dial 1930 within the first 1-2 hours (the Golden Hour). The citizen financial cyber fraud reporting system will trigger immediate account freezes at both sender and beneficiary banks.
          </div>
          <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-blue-400 font-extrabold text-sm block mb-1">STEP 2: Lodge Formal Complaint</span>
            Visit <strong>cybercrime.gov.in</strong> and submit transaction ID, bank account number, SMS screenshot, and cyber fraud details to receive an official complaint tracking number.
          </div>
          <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-blue-400 font-extrabold text-sm block mb-1">STEP 3: Freeze UPI & Cards</span>
            Contact your bank branch to immediately hotlist your debit/credit card and change your netbanking password and UPI PIN.
          </div>
        </div>
      </div>
    </div>
  );
}

