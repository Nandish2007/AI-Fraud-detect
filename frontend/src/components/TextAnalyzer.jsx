import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, ShieldCheck, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { scanText } from '../services/api';
import ResultCard from './ResultCard';

const SAMPLE_MESSAGES = [
  {
    label: 'Electricity Power Cut Scam',
    text: 'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM from the electric office because your previous month bill was not updated. Please immediately contact our electricity officer at 9876543210.',
    isScam: true
  },
  {
    label: 'KBC Lottery Winner Scam',
    text: 'Dear customer, congratulations! Your mobile number has won Rs 25,00,000 in KBC Lottery 2026. Send your bank account details and pay Rs 2500 registration fee to claim your prize.',
    isScam: true
  },
  {
    label: 'Fake SBI YONO KYC Block',
    text: 'Dear SBI user, your YONO account has been suspended due to pending KYC. Click http://bit.ly/sbi-kyc-update to update your PAN and verify OTP immediately.',
    isScam: true
  },
  {
    label: 'Hindi / Hinglish Bijli Scam',
    text: 'Aapka bijli connection aaj raat 9 baje kat diya jayega kyuki pichla bill update nahi hua. Turant call kare 9876543210 par.',
    isScam: true
  },
  {
    label: 'Genuine Bank Transaction Alert',
    text: 'Dear customer, your SBI account ending 4321 was credited with Rs 2,500.00 on 04-Nov. Ref no 348271. Available balance: Rs 18,450.00.',
    isScam: false
  }
];

export default function TextAnalyzer({ onReport }) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (inputText = text) => {
    const clean = inputText.trim();
    if (!clean) {
      setError('Please paste or type a message to analyze.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await scanText(clean);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze message. Ensure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSample = (sampleText) => {
    setText(sampleText);
    handleAnalyze(sampleText);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
          <MessageSquare className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">{t('tab_sms')}</h2>
      </div>

      <p className="text-sm text-slate-500 mb-6">
        {t('sms_tip')}
      </p>

      {/* Textarea Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAnalyze();
        }}
        className="space-y-4"
      >
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('sms_placeholder')}
          className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
        />

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setText('')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
          >
            Clear Text
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing NLP...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{t('btn_scan_sms')}</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Quick Test Samples */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          <span>Try real-world SMS/WhatsApp scam samples:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_MESSAGES.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample.text)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                sample.isScam
                  ? 'bg-rose-50/60 hover:bg-rose-100 text-rose-700 border-rose-200'
                  : 'bg-emerald-50/60 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result Presentation */}
      {result && (
        <ResultCard
          result={result}
          onReport={onReport}
          onReset={() => {
            setText('');
            setResult(null);
          }}
        />
      )}
    </div>
  );
}

