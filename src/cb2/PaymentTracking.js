import React, { useEffect, useState } from 'react';
import { ChevronRight, LogOut, Search } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useAuth } from '../AuthContext';
import ExpenseProofs from '../ExpenseProofs';
import PaymentSales from './PaymentSales';
import api from '../api';

const labels = {
  FR: { title: '2SG Suivi des paiements', mode: 'Lecture seule', exit: 'Déconnexion', recent: 'Dépenses récentes',
    intro: 'Choisis une dépense pour comparer les montants avec les justificatifs disponibles.',
    search: 'Référence ou libellé', limit: '100 dernières dépenses au maximum. Les références ambiguës sont exclues.',
    loading: 'Chargement…', empty: 'Aucune dépense à afficher.', error: 'Suivi indisponible pour cette session.' },
  DE: { title: '2SG Zahlungsübersicht', mode: 'Lesezugriff', exit: 'Abmelden', recent: 'Letzte Ausgaben',
    intro: 'Wähle eine Ausgabe, um die Beträge mit den verfügbaren Belegen zu vergleichen.',
    search: 'Referenz oder Beschreibung', limit: 'Bis zu 100 aktuelle Ausgaben mit eindeutiger Referenz.',
    loading: 'Wird geladen…', empty: 'Keine Ausgaben zum Anzeigen.', error: 'Übersicht in dieser Sitzung nicht verfügbar.' },
  EN: { title: '2SG Payment tracking', mode: 'Read only', exit: 'Sign out', recent: 'Recent expenses',
    intro: 'Select an expense to compare amounts with the available documents.',
    search: 'Reference or description', limit: 'Up to 100 recent expenses with unique references.',
    loading: 'Loading…', empty: 'No expenses to show.', error: 'Tracking unavailable for this session.' }
};

export default function PaymentTracking() {
  const { language } = useLanguage();
  const { user, logout } = useAuth();
  const t = labels[language] || labels.FR;
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.getPaymentReviews({ signal }).then(rows => {
      if (!signal.aborted) setResult({ user, rows });
    }).catch(() => { if (!signal.aborted) setResult({ user, error: true }); });
    return () => controller.abort();
  }, [user]);
  const current = result?.user === user ? result : null;
  const visible = current?.rows?.filter(row =>
    (row.ref + ' ' + row.description).toLowerCase().includes(filter.trim().toLowerCase()));
  return <main className="min-h-screen px-4 py-5" style={{ background: 'var(--m3s-surface-page)', color: 'var(--m3s-text-primary)' }}>
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-3 text-sm mb-3">
        <span className="font-semibold" style={{ color: 'var(--m3s-status-info)' }}>M3S · {t.mode}</span>
        <button type="button" onClick={() => logout()} className="flex items-center gap-2 py-3">
          <LogOut size={16} aria-hidden="true"/>{t.exit}
        </button>
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
      {user && <div className="mt-4"><PaymentSales user={user} language={language}/></div>}
      <p className="mt-2 mb-5" style={{ color: 'var(--m3s-text-secondary)' }}>{t.intro}</p>
      {!current ? <p role="status">{t.loading}</p> : current.error ? <p role="alert">{t.error}</p> :
        <section className="m3s-panel p-4">
          <h2 className="font-semibold text-lg">{t.recent}</h2>
          <label className="flex gap-2 items-center my-3 p-3 rounded-lg border" style={{ borderColor: 'var(--m3s-border-strong)' }}>
            <Search size={17} aria-hidden="true"/>
            <input type="search" autoComplete="off" aria-label={t.search} placeholder={t.search} value={filter}
              onChange={event => setFilter(event.target.value)} className="min-w-0 w-full bg-transparent"/>
          </label>
          {visible.length === 0 && <p role="status">{t.empty}</p>}
          {visible.map(row => <ExpenseProofs key={row.id} expense={row}>
            <span className="flex justify-between items-center gap-3 py-3 border-b" style={{ borderColor: 'var(--m3s-border)' }}>
              <span className="min-w-0 break-words">
                <span className="block font-medium">{row.description}</span>
                <span className="block text-sm mt-1" style={{ color: 'var(--m3s-text-secondary)' }}>{row.ref}</span>
              </span>
              <ChevronRight size={18} className="shrink-0" aria-hidden="true"/>
            </span>
          </ExpenseProofs>)}
          <p className="text-xs mt-4" style={{ color: 'var(--m3s-text-secondary)' }}>{t.limit}</p>
        </section>}
    </div>
  </main>;
}
