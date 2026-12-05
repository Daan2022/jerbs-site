'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MEASUREMENT_ID } from '@/services/analytics';

const STORAGE_KEY = 'jerbs_analytics_consent';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    'ga-disable-G-XD9K3J6TYK': boolean;
  }
}

type Consent = 'pending' | 'accepted' | 'rejected';

export default function AnalyticsConsent() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>('pending');
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const lastPage = useRef<string | null>(null);
  const publicPage = ['/', '/politica-de-privacidade', '/privacidade', '/privacy'].includes(pathname);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'accepted' || saved === 'rejected') setConsent(saved);
    } catch (error) {
      console.error('Não foi possível ler a preferência de cookies:', error);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    if (consent !== 'accepted' || !publicPage) {
      window['ga-disable-G-XD9K3J6TYK'] = true;
      lastPage.current = null;
      return;
    }

    window['ga-disable-G-XD9K3J6TYK'] = false;
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]) => { window.dataLayer.push(args); };
      window.gtag('js', new Date());
    }

    if (!document.getElementById('jerbs-google-analytics')) {
      const script = document.createElement('script');
      script.id = 'jerbs-google-analytics';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
      script.onerror = () => {
        console.error('Não foi possível carregar o Google Analytics.');
        script.remove();
      };
      document.head.appendChild(script);
    }

    if (lastPage.current !== pathname) {
      window.gtag('config', MEASUREMENT_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      window.gtag('event', 'page_view', {
        page_location: `${window.location.origin}${pathname}`,
        page_referrer: document.referrer.split(/[?#]/)[0],
      });
      lastPage.current = pathname;
    }
  }, [consent, pathname, publicPage, ready]);

  const choose = (choice: 'accepted' | 'rejected') => {
    if (choice === 'rejected') window['ga-disable-G-XD9K3J6TYK'] = true;
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch (error) {
      console.error('Não foi possível salvar a preferência de cookies:', error);
    }
    setConsent(choice);
    setEditing(false);
  };

  if (!ready || !publicPage) return null;

  if (consent !== 'pending' && !editing) {
    return (
      <button type="button" onClick={() => setEditing(true)} className="fixed bottom-4 left-4 z-[70] rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#1C75BC] shadow-lg border border-[#E0F4FF]">
        Alterar cookies
      </button>
    );
  }

  return (
    <div role="region" aria-label="Preferências de cookies" className="fixed bottom-4 left-4 right-4 z-[70] max-w-lg rounded-2xl bg-white p-5 text-[#2D2D2D] shadow-2xl border border-[#E0F4FF]">
      <p className="font-bold mb-2">Preferências de cookies</p>
      <p className="text-sm mb-4">
        Com sua autorização, usamos o Google Analytics para entender o uso do site.
        Consulte nossa <a href="/politica-de-privacidade" className="text-[#1C75BC] underline">Política de Privacidade</a>.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => choose('accepted')} className="rounded-xl bg-[#1C75BC] px-4 py-2 text-sm font-bold text-white">Aceitar Analytics</button>
        <button type="button" onClick={() => choose('rejected')} className="rounded-xl border border-[#1C75BC] px-4 py-2 text-sm font-bold text-[#1C75BC]">Recusar Analytics</button>
      </div>
    </div>
  );
}
