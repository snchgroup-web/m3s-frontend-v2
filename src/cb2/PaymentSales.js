import React, { useEffect, useState } from 'react';
import { ChevronDown, FileText } from 'lucide-react';
import api from '../api';

const copy = {
  FR: {
    review: "Paiements à examiner",
    client: "Client",
    order: "Acceptation",
    charge: "Frais",
    total: "Total brut",
    fees: "Frais cumulés",
    net: "Net reçu",
    balance: "Reste à payer",
    documents: "Pièces GED vérifiées",
    held: "Dossier à vérifier. Aucun rapprochement proposé.",
    noteRead: "Lecture seule. Les montants et les frais sont à comparer aux reçus avant toute décision.",
    receipt: "Référence du reçu",
    income: "Recette",
    noTime: 'Heure d’émission non précisée',
    decisions: {
      EMPTY: 'Registre des décisions en lecture seule. Aucune décision enregistrée.',
      REVIEW_REQUIRED: 'Registre des décisions en lecture seule. Une vérification est nécessaire.',
      UNAVAILABLE: 'Registre des décisions indisponible. Les ventes restent consultables.'
    },
    locale: 'fr-CH', title: 'Ventes et factures', loading: 'Lecture des registres…',
    empty: 'Aucune vente acceptée pour le moment.',
    error: 'Registres indisponibles. Fermez puis rouvrez cette rubrique pour réessayer.',
    conflict: 'Références à vérifier. La liste est suspendue pour éviter un double comptage.',
    accepted: 'Vente acceptée', issued: 'Facture émise', pending: 'Facture en attente',
    note: 'Le montant affiché est celui de la vente. Le paiement reste à vérifier.'
  },
  DE: {
    review: "Zahlungen prüfen",
    client: "Kunde",
    order: "Annahme",
    charge: "Gebühr",
    total: "Bruttobetrag",
    fees: "Gebühren gesamt",
    net: "Netto erhalten",
    balance: "Offen",
    documents: "Geprüfte GED-Belege",
    held: "Dossier prüfen. Kein Abgleich vorgeschlagen.",
    noteRead: "Nur Lesezugriff. Beträge und Gebühren vor einer Entscheidung mit den Belegen vergleichen.",
    receipt: "Belegreferenz",
    income: "Einnahme",
    noTime: 'Ausstellungszeit nicht angegeben',
    decisions: {
      EMPTY: 'Entscheidungsregister nur lesbar. Noch keine Entscheidung erfasst.',
      REVIEW_REQUIRED: 'Entscheidungsregister nur lesbar. Eine Prüfung ist erforderlich.',
      UNAVAILABLE: 'Entscheidungsregister nicht verfügbar. Die Verkäufe bleiben einsehbar.'
    },
    locale: 'de-CH', title: 'Verkäufe und Rechnungen', loading: 'Register werden geladen…',
    empty: 'Noch keine bestätigten Verkäufe.',
    error: 'Register nicht verfügbar. Schliessen Sie diesen Bereich und öffnen Sie ihn erneut.',
    conflict: 'Referenzen prüfen. Die Liste ist ausgeblendet, um Doppelzählungen zu vermeiden.',
    accepted: 'Bestätigter Verkauf', issued: 'Ausgestellte Rechnung', pending: 'Rechnung ausstehend',
    note: 'Angezeigt wird der Verkaufspreis. Der Zahlungseingang muss noch geprüft werden.'
  },
  EN: {
    review: "Payments for review",
    client: "Customer",
    order: "Acceptance",
    charge: "Fee",
    total: "Gross amount",
    fees: "Total fees",
    net: "Net received",
    balance: "Outstanding",
    documents: "Verified GED documents",
    held: "File needs review. No match proposed.",
    noteRead: "Read only. Check amounts and fees against the receipts before deciding.",
    receipt: "Receipt reference",
    income: "Income entry",
    noTime: 'Issue time not provided',
    decisions: {
      EMPTY: 'Decision register is read-only. No decisions recorded.',
      REVIEW_REQUIRED: 'Decision register is read-only. A review is needed.',
      UNAVAILABLE: 'Decision register unavailable. Sales can still be viewed.'
    },
    locale: 'en-GB', title: 'Sales and invoices', loading: 'Loading records…',
    empty: 'No accepted sales yet.',
    error: 'Records unavailable. Close and reopen this section to retry.',
    conflict: 'Check the references. The list is hidden to prevent double counting.',
    accepted: 'Accepted sale', issued: 'Issued invoice', pending: 'Invoice pending',
    note: 'The amount shown is the sale price. Payment still needs to be verified.'
  }
};

function PaymentDetail({ t, d, price, date }) {
  if (d.status !== 'TO_REVIEW') return <p className="mt-2 text-sm" role="status">{t.held}</p>;
  return <section className="mt-3 rounded-lg p-3 text-sm" style={{ background: 'var(--m3s-surface-raised)', overflowWrap: 'anywhere' }}>
    <h3 className="font-semibold">{t.review}</h3>
    <p>{t.client} · {d.customer}</p>
    <p>{t.order} · {d.acceptance}</p>
    <ol>{d.payments.map(p => <li className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--m3s-border)' }} key={p.incomeId}>
      <div className="flex flex-wrap gap-x-3 justify-between font-semibold">
        <span>{p.operator}</span><span>{price.format(p.gross)}</span>
      </div>
      <div>{date.format(new Date(p.paidOn))} · {t.charge} {price.format(p.fees)}</div>
      <div>{t.receipt} · <bdi>{p.reference}</bdi></div>
      <div>{t.income} · <bdi>{p.incomeId}</bdi></div>
    </li>)}</ol>
    <dl className="mt-3 pt-2 border-t" style={{ borderColor: 'var(--m3s-border)' }}>
      {[[t.total,d.gross],[t.fees,d.fees],[t.net,d.net],[t.balance,d.balance],[t.documents,null]].map(([key,value]) =>
        <div key={key} className="flex flex-wrap justify-between gap-x-2">
          <dt>{key}</dt><dd className="font-semibold">{value === null ? d.documents : price.format(value)}</dd>
        </div>)}
    </dl>
    <p className="mt-2" style={{ color: 'var(--m3s-text-secondary)' }}>{t.noteRead}</p>
  </section>;
}

function SalesList({ user, t }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.getPaymentSales({ signal }).then(({ rows, decisionRegister, dossier }) => {
      if (!signal.aborted) setState({ user, rows, decisionRegister, dossier });
    }).catch(error => {
      if (!signal.aborted) setState({ user, error: error.code === 'CB2_REVIEW_REQUIRED' ? 'conflict' : 'error' });
    });
    return () => controller.abort();
  }, [user]);
  if (!state || state.user !== user) return <p role="status">{t.loading}</p>;
  if (state.error) return <p role="alert">{t[state.error]}</p>;
  const register = <p role="status" className="mt-2 text-sm">{t.decisions[state.decisionRegister]}</p>;
  if (!state.rows.length) return <><p role="status">{t.empty}</p>{register}</>;
  const date = new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium', timeZone: 'Africa/Dakar' });
  const price = new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'XOF', currencyDisplay: 'code' });
  return <>
    <p className="text-sm" style={{ color: 'var(--m3s-text-secondary)' }}>{t.note}</p>
    {state.dossier && !state.dossier.saleId && <p role="status">{t.held}</p>}
    <ul>
      {state.rows.map(s => <li key={s.id} className="border-t mt-3 pt-3 break-words" style={{ borderColor: 'var(--m3s-border)' }}>
        <div className="flex flex-wrap justify-between gap-x-3 font-semibold">
          <span className="min-w-0">{s.id}</span><span>{price.format(s.price)}</span>
        </div>
        <div className="text-sm mt-1">{t.accepted} · {date.format(new Date(s.acceptedAt))}</div>
        <div className="text-sm mt-1">{s.invoice ?
          <>{t.issued} · {s.invoice.reference} · {date.format(new Date(s.invoice.issuedAt))}
            {s.invoice.issuedAt.length === 10 && <span> · {t.noTime}</span>}</> : t.pending}</div>
        {state.dossier?.saleId === s.id && <PaymentDetail t={t} d={state.dossier} price={price} date={date}/>}
      </li>)}
    </ul>
    {register}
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
