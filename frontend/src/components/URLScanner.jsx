import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link2, ShieldCheck, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { scanUrl } from '../services/api';
import ResultCard from './ResultCard';

const SAMPLE_URLS = [
  { label: 'Legitimate SBI Bank', url: 'https://www.onlinesbi.sbi', isScam: false },
  { label: 'Official Amazon India', url: 'https://www.amazon.in', isScam: false },
  { label: 'Fake SBI KYC Scam', url: 'http://sbi-rewards-redeem-cash.top/claim-points', isScam: true },
  { label: 'Fake Electricity Bill Portal', url: 'http://electric-bill-ebill-disconnection.online/pay', isScam: true },
  { label: 'IP-Hosted Phishing Site', url: 'http://192.168.1.50/sbi-netbanking-login/auth.php', isScam: true }
];

export default function URLScanner({ onReport }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async (targetUrl = url) => {
    const clean = targetUrl.trim();
    if (!clean) {
      setError('Please enter or paste a website URL to verify.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await scanUrl(clean);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to scan URL. Ensure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSample = (sampleUrl) => {
    setUrl(sampleUrl);
    handleScan(sampleUrl);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
          <Link2 className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">{t('tab_url')}</h2>
      </div>

      <p className="text-sm text-slate-500 mb-6">
        {t('url_tip')}
      </p>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleScan();
        }}
        className="space-y-4"
      >
        <div className="relative">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t('url_placeholder')}
            className="w-full pl-4 pr-32 py-3.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-2 bottom-2 px-5 bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-60 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{t('btn_scan_url')}</span>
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
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Try sample links for testing:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_URLS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample.url)}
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
            setUrl('');
            setResult(null);
          }}
        />
      )}
    </div>
  );
}

