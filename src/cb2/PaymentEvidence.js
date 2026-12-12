import React from 'react';

const copy = {
  FR: { title: '2SG Suivi des paiements', total: 'Total payé', fees: 'dont frais', net: 'Montant destiné au bénéficiaire',
    NO_RECEIPT: 'Aucun reçu de paiement ou de transfert accessible.',
    CHECK_AMOUNT: 'Vérifie le montant sur le reçu. Le détail manque ou ne concorde pas.',
    REFERENCE_CONFLICT: 'Plusieurs reçus portent la même référence. Vérifie avant de les compter.',
    TO_REVIEW: 'Compare les montants de la dépense au reçu. Aucune validation automatique.' },
  DE: { title: '2SG Zahlungsübersicht', total: 'Gesamtbetrag', fees: 'davon Gebühren', net: 'Empfängerbetrag',
    NO_RECEIPT: 'Kein Zahlungs- oder Überweisungsbeleg verfügbar.',
    CHECK_AMOUNT: 'Betrag auf dem Beleg prüfen. Angaben fehlen oder stimmen nicht überein.',
    REFERENCE_CONFLICT: 'Mehrere Belege haben dieselbe Referenz. Vor dem Zählen prüfen.',
    TO_REVIEW: 'Beträge mit dem Beleg vergleichen. Keine automatische Bestätigung.' },
  EN: { title: '2SG Payment tracking', total: 'Total paid', fees: 'fees included', net: 'Recipient amount',
    NO_RECEIPT: 'No payment or transfer receipt available.',
    CHECK_AMOUNT: 'Check the receipt amount. Details are incomplete or inconsistent.',
    REFERENCE_CONFLICT: 'Several receipts share a reference. Check them before counting.',
    TO_REVIEW: 'Compare the expense amounts with the receipt. No automatic confirmation.' }
};

export default function PaymentEvidence({ review, language }) {
  const t = copy[language] || copy.FR;
  const locale = { FR: 'fr-CH', DE: 'de-CH', EN: 'en-GB' }[language] || 'fr-CH';
  function format(value, currency) {
    if (!Number.isFinite(value) || value < 0 || !['CHF','USD','EUR','XOF'].includes(currency)) return null;
    return new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'code' }).format(value);
  }
  const a = review.amounts;
  const values = a ? [[t.total, format(a.total, a.currency)], [t.fees, format(a.fees, a.currency)],
    [t.net, format(a.recipient, a.recipientCurrency)]].filter(([,value]) => value) : [];
  return <section aria-label={t.title} className="mb-3 border-b border-slate-300 dark:border-slate-600 pb-3 text-sm">
    <h3 className="font-semibold mb-2">{t.title}</h3>
    {values.length > 0 && <dl className="mb-2">{values.map(([key, value]) =>
      <div key={key} className="flex flex-wrap justify-between gap-x-3 py-0.5">
        <dt>{key}</dt><dd className="font-medium tabular-nums">{value}</dd>
      </div>)}</dl>}
    <p role="status">{t[review.status]}</p>
  </section>;
}
