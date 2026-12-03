import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Flag, User, Lock, Award, BookOpen, Clock, AlertTriangle } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar({ activeTab, setActiveTab, openReportModal, user, openAuthModal, onLogout }) {
  const { t } = useTranslation();

  const navItems = [
    { id: 'scanners', label: t('nav_scan'), icon: ShieldCheck },
    { id: 'awareness', label: t('nav_awareness'), icon: BookOpen },
    { id: 'quiz', label: t('nav_quiz'), icon: Award },
    { id: 'reports', label: t('nav_reports'), icon: AlertTriangle },
    { id: 'history', label: t('nav_history'), icon: Clock },
    { id: 'admin', label: t('nav_admin'), icon: Lock }
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div
            onClick={() => setActiveTab('scanners')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 block leading-tight">
                {t('app_name')}
              </span>
              <span className="text-[11px] font-medium text-slate-500 block">
                Citizen Anti-Phishing Guard
              </span>
            </div>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />

            <button
              onClick={openReportModal}
              className="hidden sm:flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 text-xs font-bold px-3 py-2 rounded-lg transition"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{t('btn_report_scam')}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                  {user.name} ({user.role})
                </span>
                <button
                  onClick={onLogout}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded border border-rose-200"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>Citizen Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="lg:hidden flex items-center justify-between border-t border-slate-100 py-2 overflow-x-auto gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

