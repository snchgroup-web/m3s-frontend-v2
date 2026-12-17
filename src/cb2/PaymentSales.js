import React, { useEffect, useState } from 'react';
import { ChevronDown, FileText } from 'lucide-react';
import api from '../api';

const copy = {
  FR: {
    noTime: 'Heure d’émission non précisée',
    locale: 'fr-CH', title: 'Ventes et factures', loading: 'Lecture des registres…',
    empty: 'Aucune vente acceptée pour le moment.',
    error: 'Registres indisponibles. Fermez puis rouvrez cette rubrique pour réessayer.',
    conflict: 'Références à vérifier. La liste est suspendue pour éviter un double comptage.',
    accepted: 'Vente acceptée', issued: 'Facture émise', pending: 'Facture en attente',
    note: 'Le montant affiché est celui de la vente. Le paiement reste à vérifier.'
  },
  DE: {
    noTime: 'Ausstellungszeit nicht angegeben',
    locale: 'de-CH', title: 'Verkäufe und Rechnungen', loading: 'Register werden geladen…',
    empty: 'Noch keine bestätigten Verkäufe.',
    error: 'Register nicht verfügbar. Schliessen Sie diesen Bereich und öffnen Sie ihn erneut.',
    conflict: 'Referenzen prüfen. Die Liste ist ausgeblendet, um Doppelzählungen zu vermeiden.',
    accepted: 'Bestätigter Verkauf', issued: 'Ausgestellte Rechnung', pending: 'Rechnung ausstehend',
    note: 'Angezeigt wird der Verkaufspreis. Der Zahlungseingang muss noch geprüft werden.'
  },
  EN: {
    noTime: 'Issue time not provided',
    locale: 'en-GB', title: 'Sales and invoices', loading: 'Loading records…',
    empty: 'No accepted sales yet.',
    error: 'Records unavailable. Close and reopen this section to retry.',
    conflict: 'Check the references. The list is hidden to prevent double counting.',
    accepted: 'Accepted sale', issued: 'Issued invoice', pending: 'Invoice pending',
    note: 'The amount shown is the sale price. Payment still needs to be verified.'
  }
};

function SalesList({ user, t }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.getPaymentSales({ signal }).then(rows => {
      if (!signal.aborted) setState({ user, rows });
    }).catch(error => {
      if (!signal.aborted) setState({ user, error: error.code === 'CB2_REVIEW_REQUIRED' ? 'conflict' : 'error' });
    });
    return () => controller.abort();
  }, [user]);
  if (!state || state.user !== user) return <p role="status">{t.loading}</p>;
  if (state.error) return <p role="alert">{t[state.error]}</p>;
  if (!state.rows.length) return <p role="status">{t.empty}</p>;
  const date = new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium', timeZone: 'Africa/Dakar' });
  const price = new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'XOF', currencyDisplay: 'code' });
  return <>
    <p className="text-sm" style={{ color: 'var(--m3s-text-secondary)' }}>{t.note}</p>
    <ul>
      {state.rows.map(s => <li key={s.id} className="border-t mt-3 pt-3 break-words" style={{ borderColor: 'var(--m3s-border)' }}>
        <div className="flex flex-wrap justify-between gap-x-3 font-semibold">
          <span className="min-w-0">{s.id}</span><span>{price.format(s.price)}</span>
        </div>
        <div className="text-sm mt-1">{t.accepted} · {date.format(new Date(s.acceptedAt))}</div>
        <div className="text-sm mt-1">{s.invoice ?
          <>{t.issued} · {s.invoice.reference} · {date.format(new Date(s.invoice.issuedAt))}
            {s.invoice.issuedAt.length === 10 && <span> · {t.noTime}</span>}</> : t.pending}</div>
      </li>)}
    </ul>
  </>;
}

export default function PaymentSales({ user, language }) {
  const [expandedFor, setExpandedFor] = useState(null);
  const open = Boolean(user && expandedFor === user);
  const t = copy[language] || copy.FR;
  return <section className="m3s-panel mb-4">
    <h2><button type="button" className="w-full flex items-center justify-between gap-2 text-left p-4 font-semibold text-lg"
      aria-expanded={open} aria-controls="payment-sales-list" onClick={() => setExpandedFor(open ? null : user)}>
      <FileText size={19} aria-hidden="true" className="shrink-0"/>
      <span className="flex-1">{t.title}</span>
      <ChevronDown size={18} aria-hidden="true" className={open ? 'rotate-180' : ''}/>
    </button></h2>
    <div id="payment-sales-list" hidden={!open} className="px-4 pb-4">
      {open && <SalesList user={user} t={t}/>}
    </div>
  </section>;
}
