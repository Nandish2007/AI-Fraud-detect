import React, { useState } from 'react';
import { X, Flag, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { submitScamReport } from '../services/api';

export default function ReportModal({ isOpen, onClose, initialData, user }) {
  if (!isOpen) return null;

  const [target, setTarget] = useState(initialData?.url || initialData?.payload || initialData?.text || '');
  const [category, setCategory] = useState('fake_bank');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!target.trim()) {
      setError('Target (URL, Phone, or UPI ID) is required.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await submitScamReport({
        target: target.trim(),
        category,
        description: description.trim(),
        user_id: user?.id || null
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to submit scam report.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Scam Report Submitted!</h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
              Thank you for helping protect fellow citizens. Your report has been added to our community verification queue and threat feed.
            </p>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
              For monetary losses, remember to immediately dial <strong>1930</strong> or register an FIR at <strong>cybercrime.gov.in</strong>.
            </div>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition"
            >
              Done
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-amber-600 mb-2 font-bold text-sm">
              <Flag className="w-4 h-4" />
              <span>Report a Cyber Scam</span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">
              Help Protect Indian Citizens
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Found a fake banking link, fraudulent UPI QR, or electricity cutoff message? Report it here to update the blocklist.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Suspicious URL, Phone Number, or UPI ID *
                </label>
                <input
                  type="text"
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="e.g. http://sbi-kyc-scam.xyz, 9876543210, or scammer@oksbi"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Scam Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="fake_bank">Fake Bank / YONO KYC Phishing</option>
                  <option value="electricity">Electricity Bill Cutoff Fraud</option>
                  <option value="lottery">Lottery / KBC Prize Scam</option>
                  <option value="job_scam">Part-Time / Telegram Task Scam</option>
                  <option value="digital_arrest">Digital Arrest / Police Impersonation</option>
                  <option value="upi_fraud">UPI Collect / Fake Refund Fraud</option>
                  <option value="other">Other Cyber Fraud</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Description / Scam Message Text (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste the message you received or describe how the scammer approached you..."
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Submit Report</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

