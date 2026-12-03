import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Link2, QrCode, MessageSquare, Shield, ShieldCheck,
  AlertTriangle, PhoneCall, Award, Users, ExternalLink, Heart
} from 'lucide-react';

import HelplineBanner from './components/HelplineBanner';
import Navbar from './components/Navbar';
import URLScanner from './components/URLScanner';
import QRScanner from './components/QRScanner';
import TextAnalyzer from './components/TextAnalyzer';
import AwarenessHub from './components/AwarenessHub';
import ScamQuiz from './components/ScamQuiz';
import CommunityReportsFeed from './components/CommunityReportsFeed';
import HistoryView from './components/HistoryView';
import AdminDashboard from './components/AdminDashboard';
import ReportModal from './components/ReportModal';
import AuthModal from './components/AuthModal';

export default function App() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('scanners');
  const [scannerSubTab, setScannerSubTab] = useState('url'); // 'url', 'qr', 'sms'

  const [user, setUser] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportInitialData, setReportInitialData] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cyberguard_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('cyberguard_user');
    localStorage.removeItem('cyberguard_token');
    setUser(null);
  };

  const handleOpenReport = (resultData = null) => {
    setReportInitialData(resultData);
    setReportModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      
      {/* 1. Indian National Helpline Top Banner */}
      <HelplineBanner />

      {/* 2. Primary Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openReportModal={() => handleOpenReport(null)}
        user={user}
        openAuthModal={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* 3. Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW: SCANNERS */}
        {activeTab === 'scanners' && (
          <div className="space-y-8 animate-fade-in">
            {/* Hero Title */}
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/80 text-blue-700 text-xs font-extrabold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>AI-Powered Citizen Cyber Protection</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Check Before You Click, Pay, or Share Details
              </h1>
              <p className="text-sm sm:text-base text-slate-600">
                {t('app_tagline')}
              </p>
            </div>

            {/* Scanner Sub-tab Switcher (URL / QR / SMS) */}
            <div className="flex justify-center">
              <div className="bg-slate-200/80 p-1.5 rounded-2xl flex items-center gap-1 shadow-inner max-w-xl w-full">
                <button
                  onClick={() => setScannerSubTab('url')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                    scannerSubTab === 'url'
                      ? 'bg-white text-blue-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Link2 className="w-4 h-4 shrink-0" />
                  <span>{t('tab_url')}</span>
                </button>

                <button
                  onClick={() => setScannerSubTab('qr')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                    scannerSubTab === 'qr'
                      ? 'bg-white text-indigo-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>{t('tab_qr')}</span>
                </button>

                <button
                  onClick={() => setScannerSubTab('sms')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                    scannerSubTab === 'sms'
                      ? 'bg-white text-emerald-600 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>{t('tab_sms')}</span>
                </button>
              </div>
            </div>

            {/* Sub-scanner Component Rendering */}
            <div className="max-w-4xl mx-auto">
              {scannerSubTab === 'url' && <URLScanner onReport={handleOpenReport} />}
              {scannerSubTab === 'qr' && <QRScanner onReport={handleOpenReport} />}
              {scannerSubTab === 'sms' && <TextAnalyzer onReport={handleOpenReport} />}
            </div>

            {/* Citizen Protection Tips Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-0.5">Golden Rule of UPI</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    You never need to enter your UPI PIN to receive money or cashbacks. PIN is only for sending money.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-xl shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-0.5">No "Digital Arrest" Exists</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    No law enforcement agency in India conducts arrests or court trials over Skype or WhatsApp video calls.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-0.5">Dial 1930 in Golden Hour</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    If scammed, calling 1930 within 1-2 hours allows banks to freeze money before the fraudsters withdraw it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: AWARENESS HUB */}
        {activeTab === 'awareness' && (
          <AwarenessHub onStartQuiz={() => setActiveTab('quiz')} />
        )}

        {/* VIEW: SAFETY QUIZ */}
        {activeTab === 'quiz' && (
          <ScamQuiz onBackToScanners={() => setActiveTab('scanners')} />
        )}

        {/* VIEW: COMMUNITY REPORTS */}
        {activeTab === 'reports' && (
          <CommunityReportsFeed onOpenReportModal={() => handleOpenReport(null)} />
        )}

        {/* VIEW: SCAN HISTORY */}
        {activeTab === 'history' && (
          <HistoryView user={user} />
        )}

        {/* VIEW: ADMIN DASHBOARD */}
        {activeTab === 'admin' && (
          <AdminDashboard />
        )}

      </main>

      {/* 4. Modals */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        initialData={reportInitialData}
        user={user}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />

      {/* 5. Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-slate-900">{t('app_name')}</span>
            <span>• An AI Citizen Cyber Defense Platform</span>
          </div>

          <div className="flex items-center gap-6 text-slate-600">
            <a href="tel:1930" className="hover:text-rose-600 font-bold flex items-center gap-1">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>National Helpline 1930</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 flex items-center gap-1 font-semibold"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="text-slate-400">
            3rd Semester Project • Built for Indian Citizen Cyber Safety
          </div>
        </div>
      </footer>

    </div>
  );
}

