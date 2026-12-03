import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck, AlertTriangle, AlertOctagon, Volume2, VolumeX,
  Share2, Flag, ArrowRight, CheckCircle2, XCircle, Info
} from 'lucide-react';

export default function ResultCard({ result, onReport, onReset }) {
  const { t, i18n } = useTranslation();
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!result) return null;

  const { verdict, risk, reasons = [], recommendations = [], details = {}, upi_details, type } = result;

  // Verdict style configurations
  const config = {
    safe: {
      title: t('verdict_safe'),
      bg: 'bg-emerald-50 border-emerald-300 text-emerald-950',
      badgeBg: 'bg-emerald-600 text-white',
      barColor: 'bg-emerald-500',
      icon: ShieldCheck,
      cardBorder: 'border-emerald-300',
      glow: 'safe-glow'
    },
    suspicious: {
      title: t('verdict_suspicious'),
      bg: 'bg-amber-50 border-amber-300 text-amber-950',
      badgeBg: 'bg-amber-500 text-white',
      barColor: 'bg-amber-500',
      icon: AlertTriangle,
      cardBorder: 'border-amber-300',
      glow: 'suspicious-glow'
    },
    dangerous: {
      title: t('verdict_dangerous'),
      bg: 'bg-rose-50 border-rose-300 text-rose-950',
      badgeBg: 'bg-rose-600 text-white',
      barColor: 'bg-rose-600',
      icon: AlertOctagon,
      cardBorder: 'border-rose-400',
      glow: 'danger-glow'
    }
  }[verdict] || config.safe;

  const VerdictIcon = config.icon;

  // Multilingual Voice Read-Aloud via Web Speech API
  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported by your browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Build speech script in natural spoken style
    const reasonsSpoken = reasons
      .map((r) => t(`reasons.${r.code}`, { defaultValue: r.message }))
      .join('. ');

    const speechText = `${config.title}. Fraud risk score is ${risk} out of 100. Warning reasons: ${reasonsSpoken}.`;

    const utterance = new SpeechSynthesisUtterance(speechText);

    // Map language code to speech synthesis BCP-47
    const langMap = {
      en: 'en-IN',
      hi: 'hi-IN',
      kn: 'kn-IN',
      ta: 'ta-IN',
      te: 'te-IN'
    };
    utterance.lang = langMap[i18n.language] || 'en-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // WhatsApp Warning Sharing
  const handleShareWhatsApp = () => {
    const textTarget = result.url || result.payload || result.text || 'Cyber threat';
    const msg = `🚨 *Cyber Fraud Warning Alert!* 🚨\n\nI checked this suspicious link/message on CyberGuard AI:\n👉 ${textTarget.substring(0, 100)}\n\n⚠️ *Verdict: ${verdict.toUpperCase()} (Risk Score: ${risk}/100)*\n\nBe alert! Never share OTP, PIN, or banking passwords. Report scams to National Helpline 1930.`;
    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(shareUrl, '_blank');
  };

  return (
    <div className={`mt-6 rounded-2xl border-2 ${config.cardBorder} bg-white shadow-xl overflow-hidden ${config.glow} transition-all`}>
      
      {/* Top Verdict Header */}
      <div className={`px-6 py-5 ${config.bg} border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl ${config.badgeBg} shadow-md`}>
            <VerdictIcon className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider font-extrabold text-slate-500 block">
              Citizen Safety Verdict
            </span>
            <h3 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span>{config.title}</span>
            </h3>
          </div>
        </div>

        {/* Risk Score Gauge */}
        <div className="flex items-center sm:flex-col sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200/60">
          <span className="text-xs font-bold text-slate-600 uppercase">
            {t('risk_score')}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900">{risk}</span>
            <span className="text-sm font-semibold text-slate-500">/100</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-2.5">
        <div
          className={`h-2.5 ${config.barColor} transition-all duration-700 ease-out`}
          style={{ width: `${Math.max(4, risk)}%` }}
        />
      </div>

      {/* Body Content */}
      <div className="p-6 space-y-6">

        {/* UPI Scam Callout (if payload is UPI) */}
        {type === 'upi' && upi_details && (
          <div className="p-4 bg-rose-50 border-2 border-rose-200 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-sm">
              <AlertOctagon className="w-5 h-5" />
              <span>UPI PAYEE ANALYSIS (Quishing Protection)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
              <div><strong className="text-slate-900">Payee VPA:</strong> {upi_details.vpa || 'Not specified'}</div>
              <div><strong className="text-slate-900">Claimed Name:</strong> {upi_details.name || 'Not provided'}</div>
              <div><strong className="text-slate-900">Requested Amount:</strong> ₹{upi_details.amount || '0 (Any amount)'}</div>
              <div><strong className="text-slate-900">Transaction Note:</strong> {upi_details.note || 'None'}</div>
            </div>
            <p className="text-xs text-rose-800 font-semibold pt-1">
              ⚠️ Warning: You only enter UPI PIN to SEND money, never to RECEIVE money or claim cashbacks!
            </p>
          </div>
        )}

        {/* Detected Warning Signals */}
        <div>
          <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600" />
            <span>{t('detected_signals')}</span>
          </h4>
          <div className="space-y-2.5">
            {reasons.map((r, idx) => {
              const localizedMessage = t(`reasons.${r.code}`, { defaultValue: r.message });
              const isHigh = r.severity === 'high';
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-sm transition ${
                    isHigh
                      ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                      : r.severity === 'medium'
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {isHigh ? (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <span className="font-semibold block">{localizedMessage}</span>
                    <span className="text-[11px] font-mono text-slate-500 uppercase">
                      Code: {r.code}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Citizen Safety Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-800 mb-2.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t('recommendations')}</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
              {recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Controls & Citizen Assistance */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Read Aloud Button */}
            <button
              onClick={handleReadAloud}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                isSpeaking
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 animate-bounce" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
              <span>{isSpeaking ? 'Stop Voice' : t('voice_listen')}</span>
            </button>

            {/* Share Warning to WhatsApp */}
            <button
              onClick={handleShareWhatsApp}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 transition"
            >
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>{t('btn_share_warning')}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {verdict !== 'safe' && (
              <button
                onClick={() => onReport && onReport(result)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 transition"
              >
                <Flag className="w-4 h-4 text-rose-600" />
                <span>{t('btn_report_scam')}</span>
              </button>
            )}

            <button
              onClick={onReset}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              Scan Another
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

