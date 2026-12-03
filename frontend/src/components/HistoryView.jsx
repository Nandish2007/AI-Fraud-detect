import React, { useState, useEffect } from 'react';
import { Clock, Trash2, ShieldCheck, AlertTriangle, AlertOctagon, Link2, QrCode, MessageSquare, Loader2 } from 'lucide-react';
import { getScanHistory, clearScanHistory } from '../services/api';

export default function HistoryView({ user }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const fetchHistory = () => {
    setLoading(true);
    getScanHistory(user?.id || null)
      .then((data) => {
        setHistory(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear your scan history?')) return;
    setClearing(true);
    try {
      await clearScanHistory(user?.id || null);
      setHistory([]);
    } catch (err) {
      alert('Failed to clear history');
    } finally {
      setClearing(false);
    }
  };

  const getVerdictBadge = (verdict) => {
    if (verdict === 'safe') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>SAFE</span>
        </span>
      );
    }
    if (verdict === 'suspicious') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>SUSPICIOUS</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
        <AlertOctagon className="w-3.5 h-3.5" />
        <span>DANGEROUS</span>
      </span>
    );
  };

  const getTypeIcon = (type) => {
    if (type === 'url') return <Link2 className="w-4 h-4 text-blue-600" />;
    if (type === 'qr') return <QrCode className="w-4 h-4 text-indigo-600" />;
    return <MessageSquare className="w-4 h-4 text-emerald-600" />;
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 text-slate-700 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Recent Scan History</h2>
            <p className="text-xs text-slate-500">Record of URLs, QR codes, and messages checked by you</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClear}
            disabled={clearing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading history...</span>
        </div>
      ) : history.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-sm">
          No past scans recorded yet. Try scanning a URL, QR code, or SMS above!
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {history.map((item) => (
            <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg shrink-0 mt-0.5">
                  {getTypeIcon(item.scan_type)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 break-all max-w-xl">
                    {item.input_target}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                    <span className="uppercase font-bold tracking-wider">{item.scan_type}</span>
                    <span>•</span>
                    <span>{new Date(item.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:shrink-0">
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Risk Score</span>
                  <span className="text-sm font-bold text-slate-800">{item.risk_score}/100</span>
                </div>
                {getVerdictBadge(item.verdict)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

