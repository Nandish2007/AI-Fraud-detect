import React, { useState, useEffect } from 'react';
import { AlertTriangle, Flag, ShieldCheck, Clock, ExternalLink, Loader2 } from 'lucide-react';
import { getRecentReports } from '../services/api';

export default function CommunityReportsFeed({ onOpenReportModal }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecentReports()
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider mb-1">
            <AlertTriangle className="w-4 h-4" />
            <span>Community Blocklist Feed</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Recently Flagged Scam Indicators</h2>
          <p className="text-xs text-slate-500">
            Threats submitted by citizens across India to prevent others from falling victim
          </p>
        </div>

        <button
          onClick={onOpenReportModal}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-bold text-xs rounded-xl transition shadow-sm shrink-0"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Report a New Scam</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading community reports...</span>
        </div>
      ) : reports.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-sm">
          No reports yet. Be the first citizen to report a suspicious number, link, or UPI ID!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    {item.category.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      item.status === 'verified_scam'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="font-mono text-xs font-bold text-slate-900 break-all mb-2">
                  {item.target}
                </div>

                {item.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 mb-3">
                    "{item.description}"
                  </p>
                )}
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                <span className="font-semibold text-rose-600 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Report #{item.id}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

