import React from 'react';
import { financeGlossaryNotes } from './financeGlossaryNotes';
import { getGlossaryContextEntry } from './glossaryContext';
import FunctionGlossary, { buildFunctionGlossaryTerms } from './FunctionGlossary';

export const FINANCE_GLOSSARY_GROUPS = Object.freeze([
  {
    id: 'payment',
    labels: { FR: 'Paiement & transfert', EN: 'Payment & transfer', DE: 'Zahlung & Überweisung' },
    termIds: ['FIN-MONTANT-ENVOYE', 'FIN-FRAIS-TRANSACTION', 'FIN-MONTANT-TOTAL-DEBITE', 'FIN-MONTANT-RECU']
  },
  {
    id: 'foreign-exchange',
    labels: { FR: 'Change', EN: 'Foreign exchange', DE: 'Devisen' },
    termIds: ['FIN-TAUX-CHANGE-APPLIQUE']
  },
  {
    id: 'data-evidence',
    labels: { FR: 'Données, relations & preuves', EN: 'Data, relationships & evidence', DE: 'Daten, Beziehungen & Nachweise' },
    termIds: ['FIN-ECRITURE-FINANCIERE', 'FIN-AGREGAT-GLOBAL', 'FIN-EXTRAIT-CHARGE', 'DATA-RELATION-REFERENTIELLE', 'FIN-JUSTIFICATIF-FINANCIER']
  }
]);

export const FINANCE_GLOSSARY_COPY = Object.freeze({
  FR: {
    eyebrow: 'GLOSSAIRE LOCAL · DÉFINITIONS VALIDÉES & CANDIDATES',
    title: 'Glossaire Finances',
    intro: "Les dix définitions validées couvrent les transferts et les données financières. Un montant absent reste distinct d’un zéro confirmé.",
    search: 'Rechercher un terme ou une définition…',
    all: 'Tous les domaines',
    terms: 'termes',
    empty: 'Aucun terme ne correspond à ces critères.',
    validated: 'Définition validée',
    candidate: 'Définition proposée',
    stableId: 'Identifiant stable',
    version: 'Version',
    localDomain: 'Contexte métier',
    source: 'Source maîtresse',
    central: 'Glossaire central 2SG',
    openCentral: 'Examiner dans le Glossaire central',
    governance: 'Toute modification ou nouvelle entrée est proposée au Glossaire central, puis réutilisée dans cette vue locale après validation.'
  },
  EN: {
    eyebrow: 'LOCAL GLOSSARY · VALIDATED & CANDIDATE DEFINITIONS',
    title: 'Finance Glossary',
    intro: "The ten approved definitions cover transfers and financial data. A missing amount remains distinct from a confirmed zero.",
    search: 'Search a term or definition…',
    all: 'All domains',
    terms: 'terms',
    empty: 'No term matches these criteria.',
    validated: 'Validated definition',
    candidate: 'Proposed definition',
    stableId: 'Stable identifier',
    version: 'Version',
    localDomain: 'Business context',
    source: 'Master source',
    central: '2SG Central Glossary',
    openCentral: 'Review in the Central Glossary',
    governance: 'Any change or new entry is proposed to the Central Glossary, then reused in this local view after validation.'
  },
  DE: {
    eyebrow: 'LOKALES GLOSSAR · VALIDIERTE DEFINITIONEN & KANDIDATEN',
    title: 'Glossar Finanzen',
    intro: "Die zehn bestätigten Definitionen betreffen Überweisungen und Finanzdaten. Ein fehlender Betrag bleibt von einer bestätigten Null zu unterscheiden.",
    search: 'Begriff oder Definition suchen…',
    all: 'Alle Bereiche',
    terms: 'Begriffe',
    empty: 'Kein Begriff entspricht diesen Kriterien.',
    validated: 'Validierte Definition',
    candidate: 'Vorgeschlagene Definition',
    stableId: 'Stabile Kennung',
    version: 'Version',
    localDomain: 'Fachlicher Kontext',
    source: 'Maßgebliche Quelle',
    central: 'Zentrales 2SG-Glossar',
    openCentral: 'Im zentralen Glossar prüfen',
    governance: 'Änderungen oder neue Einträge werden dem zentralen Glossar vorgeschlagen und nach Validierung in dieser lokalen Sicht wiederverwendet.'
  }
});

export const getFinanceGlossaryTerms = (language = 'FR') => (
  buildFunctionGlossaryTerms(FINANCE_GLOSSARY_GROUPS, language)
);

function renderFinanceNote(term, language) {
  const note = term.usage?.check ? term.usage : financeGlossaryNotes[term.id]?.[language];
  if (!note) return null;
  const reference = term.id === 'FIN-TAUX-CHANGE-APPLIQUE'
    ? getGlossaryContextEntry('FIN-TAUX-CHANGE-REFERENCE', language) : null;
  return <div className="mt-3 text-sm leading-6" lang={language.toLowerCase()}>
    <p>{note.check}</p>
    {reference && <a className="inline-flex min-h-11 items-center underline"
      href="/ged?tab=knowledge&term=FIN-TAUX-CHANGE-REFERENCE&returnTo=finance-glossary">
      {reference.term}
    </a>}
  </div>;
}

const FinanceGlossary = ({ language = 'FR' }) => (
  <FunctionGlossary
    language={language}
    groups={FINANCE_GLOSSARY_GROUPS}
    copy={FINANCE_GLOSSARY_COPY}
    glossaryId="finance-glossary"
    renderTermNote={renderFinanceNote}
    centralReturnTo="finance-glossary"
  />
);

export default FinanceGlossary;
