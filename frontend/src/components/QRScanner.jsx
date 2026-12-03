import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { QrCode, Camera, Upload, AlertOctagon, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { scanQR } from '../services/api';
import ResultCard from './ResultCard';

const SAMPLE_QRS = [
  {
    label: 'Fake UPI Refund (Collect Request Scam)',
    payload: 'upi://pay?pa=refund.desk.sbi@ybl&pn=SBI%20Refund%20Officer&am=4999&cu=INR&tn=KBC%20Cashback%20Reward',
    isScam: true
  },
  {
    label: 'Malicious Quishing Link (Fake Bank KYC)',
    payload: 'http://paytm-kyc-update-verify.xyz/account/login',
    isScam: true
  },
  {
    label: 'Legitimate Merchant QR (Bangalore Metro)',
    payload: 'upi://pay?pa=bmrcl.metro@axisbank&pn=BMRCL%20Metro%20Tickets&am=30&cu=INR',
    isScam: false
  }
];

export default function QRScanner({ onReport }) {
  const { t } = useTranslation();
  const [manualInput, setManualInput] = useState('');
  const [scanningCamera, setScanningCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    return () => {
      // Clean up camera on unmount
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleScanPayload = async (payload) => {
    const clean = payload.trim();
    if (!clean) {
      setError('No QR code payload detected.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await scanQR(clean);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze QR code payload.');
    } finally {
      setLoading(false);
    }
  };

  // Start live camera QR scanner
  const startCamera = async () => {
    setError('');
    setScanningCamera(true);

    try {
      const html5QrCode = new Html5Qrcode('qr-reader-container');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          // Success callback: stop camera and analyze payload safely
          html5QrCode.stop().then(() => {
            setScanningCamera(false);
            setManualInput(decodedText);
            handleScanPayload(decodedText);
          }).catch(() => {});
        },
        () => {
          // Ignored per-frame scan errors
        }
      );
    } catch (err) {
      setError('Unable to access camera. Please allow camera permissions or upload an image.');
      setScanningCamera(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      await html5QrCodeRef.current.stop().catch(() => {});
    }
    setScanningCamera(false);
  };

  // File upload QR decoding
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    setLoading(true);

    try {
      const html5QrCode = new Html5Qrcode('qr-file-decoder');
      const decodedText = await html5QrCode.scanFile(file, true);
      setManualInput(decodedText);
      await handleScanPayload(decodedText);
    } catch (err) {
      setError('Could not detect a valid QR code in the uploaded image. Please try a clearer picture.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
          <QrCode className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">{t('qr_title')}</h2>
      </div>

      <p className="text-sm text-slate-500 mb-6">
        {t('qr_tip')}
      </p>

      {/* Quishing Warning Banner */}
      <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-900">
        <AlertOctagon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold">Important Citizen Alert for UPI QR Codes:</strong>
          Scanning a QR code and entering your UPI PIN is <u>ONLY</u> for paying money, NEVER for receiving money or claiming lottery/prizes.
        </div>
      </div>

      {/* Camera / Upload Action Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Camera Toggle */}
        <div>
          {!scanningCamera ? (
            <button
              type="button"
              onClick={startCamera}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Camera className="w-4 h-4" />
              <span>{t('qr_scan_camera')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="w-full py-3.5 px-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              <span>{t('qr_stop_camera')}</span>
            </button>
          )}
        </div>

        {/* Upload Image Button */}
        <div>
          <label className="w-full py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 cursor-pointer border border-slate-300">
            <Upload className="w-4 h-4 text-slate-600" />
            <span>{t('qr_upload_image')}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Live Camera Scanner Box */}
      {scanningCamera && (
        <div className="mb-6 p-4 bg-slate-900 rounded-2xl text-center">
          <div className="text-white text-xs font-semibold mb-3">
            Point camera at the QR code (Hold steady)
          </div>
          <div id="qr-reader-container" className="overflow-hidden rounded-xl mx-auto max-w-sm" />
        </div>
      )}

      {/* Hidden file decoder element needed by Html5Qrcode */}
      <div id="qr-file-decoder" className="hidden" />

      {/* Manual Input Fallback */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-700 block">
          {t('qr_manual_input')}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="upi://pay?pa=... or https://..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => handleScanPayload(manualInput)}
            className="px-5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
            <span>{t('btn_scan_qr')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Test Samples */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>Test sample QR code payloads:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QRS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setManualInput(sample.payload);
                handleScanPayload(sample.payload);
              }}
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
            setManualInput('');
            setResult(null);
          }}
        />
      )}
    </div>
  );
}

