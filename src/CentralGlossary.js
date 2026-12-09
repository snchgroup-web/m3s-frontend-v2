import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GlossaryEntryPanel } from './GlossaryHelp';
import { canonicalTermId, centralTermIds, resolveGlossaryTerm, useCentralRegistry } from './centralGlossaryRegistry';

const labels = {
  FR: {
    title: 'Glossaire central 2SG', search: 'Rechercher un terme ou une variante', all: 'Toutes les fiches', documents: 'Fiches du document Google', browse: 'Parcourir le registre',
    empty: 'Aucune fiche ne correspond à la recherche.', loading: 'Chargement des fiches documentaires…', unavailable: 'Les fiches documentaires sont temporairement indisponibles. Les termes du site restent consultables.',
    unknown: 'Identifiant de fiche introuvable.', reference: 'Document de référence', previous: 'Précédent', next: 'Suivant', page: 'Page', fields: 'Repères du document',
    domain: 'Domaine', subdomain: 'Sous-domaine', context: 'Contexte', aliases: 'Variantes', related: 'Termes associés', avoid: 'À éviter', example: 'Exemple 2SG', locations: 'Emplacements', functions: 'Fonctions liées', modules: 'Modules M3S liés', roles: 'Rôles métiers liés'
  },
  DE: {
    title: 'Zentrales 2SG-Glossar', search: 'Begriff oder Variante suchen', all: 'Alle Einträge', documents: 'Einträge aus dem Google-Dokument', browse: 'Register durchsuchen',
    empty: 'Keine passenden Einträge gefunden.', loading: 'Dokumentationseinträge werden geladen…', unavailable: 'Die Dokumentationseinträge sind vorübergehend nicht verfügbar. Die Begriffe der Website bleiben zugänglich.',
    unknown: 'Eintragskennung nicht gefunden.', reference: 'Referenzdokument', previous: 'Zurück', next: 'Weiter', page: 'Seite', fields: 'Angaben aus dem Dokument (FR)',
    domain: 'Bereich', subdomain: 'Teilbereich', context: 'Kontext', aliases: 'Varianten', related: 'Verwandte Begriffe', avoid: 'Zu vermeiden', example: '2SG-Beispiel', locations: 'Einsatzorte', functions: 'Zugehörige Funktionen', modules: 'Zugehörige M3S-Module', roles: 'Zugehörige Rollen'
  },
  EN: {
    title: '2SG Central Glossary', search: 'Search for a term or variant', all: 'All entries', documents: 'Entries from the Google document', browse: 'Browse the register',
    empty: 'No matching entries.', loading: 'Loading documentary entries…', unavailable: 'Documentary entries are temporarily unavailable. Site terms remain available.',
    unknown: 'Entry identifier not found.', reference: 'Reference document', previous: 'Previous', next: 'Next', page: 'Page', fields: 'Details from the document (FR)',
    domain: 'Domain', subdomain: 'Subdomain', context: 'Context', aliases: 'Variants', related: 'Related terms', avoid: 'Usage to avoid', example: '2SG example', locations: 'Where used', functions: 'Related functions', modules: 'Related M3S modules', roles: 'Related roles'
  }
};

const fieldOrder = ['domain', 'context', 'example', 'aliases', 'related', 'avoid', 'subdomain', 'locations', 'functions', 'modules', 'roles'];
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const pageSize = 10;

export default function CentralGlossary({ termId, language, returnTo, onReturn, returnLabel }) {
  const t = labels[language] || labels.FR;
  const { registry, failed } = useCentralRegistry();
  const [query, setQuery] = useState('');
  const [documentsOnly, setDocumentsOnly] = useState(false);
  const [requestedPage, setPage] = useState(1);
  const heading = useRef(null);
  const previousTerm = useRef(termId);
  useEffect(() => {
    if (previousTerm.current !== termId) heading.current?.focus();
    previousTerm.current = termId;
  }, [termId]);

  const path = id => {
    const params = new URLSearchParams({ tab: 'knowledge' });
    if (id) params.set('term', id); else params.set('register', 'central');
    if (returnTo) params.set('returnTo', returnTo);
    return '/ged?' + params.toString();
  };
  const entries = centralTermIds(registry).map(id => resolveGlossaryTerm(id, language, registry)).filter(Boolean);
  const current = entries.find(entry => entry.id === canonicalTermId(termId));
  const needle = fold(query.trim());
  const filtered = entries.filter(entry => (!documentsOnly || entry.documentUrl) &&
    fold([entry.term, entry.id, entry.shortDefinition, entry.documentDetails?.aliases, entry.documentDetails?.domain].join(' ')).includes(needle))
    .sort((a, b) => a.term.localeCompare(b.term, language));
  const pages = Math.ceil(filtered.length / pageSize);
  const page = Math.max(1, Math.min(requestedPage, pages));
  const docUrl = registry && 'https://docs.google.com/document/d/' + registry.documentId + '/edit';
  const listHeading = useRef(null);
  function changePage(number) {
    setPage(number);
    listHeading.current?.focus();
  }
  return <section className="m3s-panel min-w-0 space-y-4 p-4 sm:p-6" aria-label={t.title}>
    <h2 ref={heading} tabIndex={-1} className="m3s-page-title scroll-mt-24">{t.title}{registry && ' · ' + registry.version}</h2>
    {registry && <p className="text-sm"><a href={current?.documentUrl || docUrl} className="underline">{t.reference} · {registry.sourceId}</a>
      {' · '}{new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(registry.reviewed + 'T00:00:00Z'))}</p>}
    {!registry && <p role="status">{failed ? t.unavailable : t.loading}</p>}
    {termId ? <>
      <Link to={path()} className="m3s-secondary-button inline-flex min-h-11 items-center px-3">{t.browse} ({entries.length})</Link>
      {current && <GlossaryEntryPanel termId={current.id} resolvedEntry={current} language={language} onReturn={onReturn} returnLabel={returnLabel}>
        {current.documentDetails && <section className="mt-5 break-words">
          <h4 className="font-bold">{t.fields}</h4>
          <dl lang="fr" className="mt-3 grid gap-3 text-sm">
            {fieldOrder.filter(key => current.documentDetails[key]).map(key => <div key={key}>
              <dt lang={language.toLowerCase()} className="font-semibold">{t[key]}</dt><dd>{current.documentDetails[key]}</dd>
            </div>)}
          </dl>
        </section>}
      </GlossaryEntryPanel>}
      {!current && (registry || failed) && <p role="status">{t.unknown}</p>}
    </> : <>
      <div className="flex flex-wrap gap-2">
        {[false, true].map(only => <button type="button" key={String(only)} aria-pressed={documentsOnly === only}
          disabled={only && !registry} className={'min-h-11 px-3 ' + (documentsOnly === only ? 'm3s-primary-button' : 'm3s-secondary-button')}
          onClick={() => { setDocumentsOnly(only); setPage(1); }}>
          {only ? t.documents : t.all} ({only ? registry?.entries.length ?? '…' : entries.length})
        </button>)}
      </div>
      <input aria-label={t.search} placeholder={t.search} className="m3s-field min-h-11 min-w-0 w-full px-3" type="search" value={query}
        onChange={event => { setQuery(event.target.value); setPage(1); }} />
      <h3 ref={listHeading} tabIndex={-1} className="scroll-mt-24 font-bold">{documentsOnly ? t.documents : t.all} ({filtered.length})</h3>
      {filtered.length === 0 ? <p role="status">{t.empty}</p> : <ul className="grid min-w-0 grid-cols-1 gap-x-6 md:grid-cols-2">
        {filtered.slice((page - 1) * pageSize, page * pageSize).map(entry => <li key={entry.id} className="min-w-0 border-t py-2" style={{ borderColor: 'var(--m3s-border)' }}>
          <Link to={path(entry.id)} className="inline-flex min-h-11 items-center break-words font-semibold underline">{entry.term}{entry.sourceLanguage && entry.sourceLanguage !== language && ' (FR)'}</Link>
          <p lang={(entry.sourceLanguage || language).toLowerCase()} className="break-words pb-2 text-sm">{entry.shortDefinition}</p>
        </li>)}
      </ul>}
      {pages > 1 && <nav aria-label={t.page} className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} className="m3s-secondary-button min-h-11 px-3" onClick={() => changePage(page - 1)}>{t.previous}</button>
        <span aria-live="polite">{t.page} {page} / {pages}</span>
        <button type="button" disabled={page >= pages} className="m3s-secondary-button min-h-11 px-3" onClick={() => changePage(page + 1)}>{t.next}</button>
      </nav>}
    </>}
    {!current && <button type="button" className="m3s-secondary-button min-h-11 px-3" onClick={onReturn}>{returnLabel}</button>}
  </section>;
}
