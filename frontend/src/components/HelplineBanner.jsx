import React from 'react';
import { PhoneCall, ShieldAlert, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function HelplineBanner() {
  const { t } = useTranslation();

  return (
    <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white py-3 px-4 shadow-md border-b border-indigo-700/50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2.5">
          <div className="bg-rose-500/20 text-rose-300 p-1.5 rounded-full ring-1 ring-rose-400/30">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
          <span className="font-medium text-slate-200">
            {t('golden_hour_notice')}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="tel:1930"
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold px-4 py-1.5 rounded-full transition shadow-sm"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t('call_helpline')}</span>
          </a>

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-indigo-200 hover:text-white underline text-xs font-medium"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

