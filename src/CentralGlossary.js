import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GlossaryEntryPanel } from './GlossaryHelp';
import CentralGlossaryDetails from './CentralGlossaryDetails';
import { canonicalTermId, centralTermIds, resolveGlossaryTerm, useCentralRegistry } from './centralGlossaryRegistry';

const labels = {
  FR: {
    title: 'Glossaire central 2SG', search: 'Rechercher un terme ou une variante', all: 'Tout', index: 'Index alphabétique', results: 'Résultats', usedIn: 'Consultable dans', missing: 'Rubriques non renseignées', browse: 'Parcourir le registre',
    empty: 'Aucune fiche ne correspond à la recherche.', loading: 'Chargement des fiches documentaires…', unavailable: 'Les fiches documentaires sont temporairement indisponibles. Les termes du site restent consultables.',
    unknown: 'Identifiant de fiche introuvable.', reference: 'Document de référence', previous: 'Précédent', next: 'Suivant', page: 'Page', fields: 'Repères de la fiche',
    domain: 'Domaine', subdomain: 'Sous-domaine', context: 'Contexte', aliases: 'Variantes', related: 'Termes associés', avoid: 'À éviter', example: 'Exemple 2SG', locations: 'Emplacements', functions: 'Fonctions liées', modules: 'Modules M3S liés', roles: 'Rôles métiers liés'
  },
  DE: {
    title: 'Zentrales 2SG-Glossar', search: 'Begriff oder Variante suchen', all: 'Alle', index: 'Alphabetisches Register', results: 'Treffer', usedIn: 'Zu finden in', missing: 'Nicht ausgefüllte Felder', browse: 'Register durchsuchen',
    empty: 'Keine passenden Einträge gefunden.', loading: 'Dokumentationseinträge werden geladen…', unavailable: 'Die Dokumentationseinträge sind vorübergehend nicht verfügbar. Die Begriffe der Website bleiben zugänglich.',
    unknown: 'Eintragskennung nicht gefunden.', reference: 'Referenzdokument', previous: 'Zurück', next: 'Weiter', page: 'Seite', fields: 'Angaben zum Begriff',
    domain: 'Bereich', subdomain: 'Teilbereich', context: 'Kontext', aliases: 'Varianten', related: 'Verwandte Begriffe', avoid: 'Zu vermeiden', example: '2SG-Beispiel', locations: 'Einsatzorte', functions: 'Zugehörige Funktionen', modules: 'Zugehörige M3S-Module', roles: 'Zugehörige Rollen'
  },
  EN: {
    title: '2SG Central Glossary', search: 'Search for a term or variant', all: 'All', index: 'Alphabetical index', results: 'Results', usedIn: 'Used in', missing: 'Fields not yet documented', browse: 'Browse the register',
    empty: 'No matching entries.', loading: 'Loading documentary entries…', unavailable: 'Documentary entries are temporarily unavailable. Site terms remain available.',
    unknown: 'Entry identifier not found.', reference: 'Reference document', previous: 'Previous', next: 'Next', page: 'Page', fields: 'Entry details',
    domain: 'Domain', subdomain: 'Subdomain', context: 'Context', aliases: 'Variants', related: 'Related terms', avoid: 'Usage to avoid', example: '2SG example', locations: 'Where used', functions: 'Related functions', modules: 'Related M3S modules', roles: 'Related roles'
  }
};

const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function initialOf(term) {
  const initial = fold(term.trim()).replace(/^œ/, 'o').replace(/^æ/, 'a').charAt(0);
  if (/\d/.test(initial)) return '0–9';
  return initial.toUpperCase() || '#';
}
const pageSize = 10;

export default function CentralGlossary({ termId, language, returnTo, onReturn, returnLabel }) {
  const t = labels[language] || labels.FR;
  const { registry, failed } = useCentralRegistry();
  const [query, setQuery] = useState('');
  const [initial, setInitial] = useState('');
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
  const collator = new Intl.Collator(language, { sensitivity: 'base', numeric: true });
  const initials = [...new Set(entries.map(entry => initialOf(entry.term)))].sort(collator.compare);
  const activeInitial = initials.includes(initial) ? initial : '';
  const filtered = entries.filter(entry => (!activeInitial || initialOf(entry.term) === activeInitial) &&
    fold([entry.term, entry.id, entry.shortDefinition, entry.usage?.aliases, entry.documentDetails?.aliases, entry.documentDetails?.domain].join(' ')).includes(needle))
    .sort((a, b) => collator.compare(a.term, b.term));
  const pages = Math.ceil(filtered.length / pageSize);
  const page = Math.max(1, Math.min(requestedPage, pages));
  const groups = new Map();
  for (const entry of filtered.slice((page - 1) * pageSize, page * pageSize)) {
    const key = initialOf(entry.term);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  const listHeading = useRef(null);
  function changePage(number) {
    setPage(number);
    listHeading.current?.focus();
  }
  return <section className="m3s-panel min-w-0 space-y-4 p-4 sm:p-6" aria-label={t.title}>
    <h2 ref={heading} tabIndex={-1} className="m3s-page-title scroll-mt-24">{t.title}{registry && ' · ' + (registry.edition?.date || registry.version)}</h2>
    {!registry && <p role="status">{failed ? t.unavailable : t.loading}</p>}
    {termId ? <>
      <Link to={path()} className="m3s-secondary-button inline-flex min-h-11 items-center px-3">{t.browse} ({entries.length})</Link>
      {current && <GlossaryEntryPanel termId={current.id} resolvedEntry={current} language={language} onReturn={onReturn} returnLabel={returnLabel}>
        <CentralGlossaryDetails entry={current} language={language} labels={t} registryAvailable={Boolean(registry)} entries={entries} path={path} />
      </GlossaryEntryPanel>}
      {!current && (registry || failed) && <p role="status">{t.unknown}</p>}
    </> : <>
      <h3 className="font-bold">{t.index} ({entries.length})</h3>
      <input aria-label={t.search} placeholder={t.search} className="m3s-field min-h-11 min-w-0 w-full px-3" type="search" value={query}
        onChange={event => { setQuery(event.target.value); setInitial(''); setPage(1); }} />
      <nav aria-label={t.index} className="flex flex-wrap gap-1">
        {['', ...initials].map(letter => <button type="button" key={letter} aria-pressed={letter === activeInitial}
          className={'min-h-11 min-w-9 px-2 text-sm ' + (letter === activeInitial ? 'm3s-primary-button' : 'm3s-secondary-button')}
          onClick={() => { setInitial(letter); setQuery(''); setPage(1); }}>{letter || t.all}</button>)}
      </nav>
      <div ref={listHeading} tabIndex={-1} className="scroll-mt-24 space-y-4">
        {(needle || activeInitial) && <p role="status" className="text-sm">{t.results} ({filtered.length})</p>}
        {filtered.length === 0 && <p>{t.empty}</p>}
        {Array.from(groups, ([letter, rows]) => <section key={letter}>
          <h4 className="font-bold">{letter}</h4>
          <ul className="grid min-w-0 grid-cols-1 gap-x-6 md:grid-cols-2">
            {rows.map(entry => <li key={entry.id} className="min-w-0 border-t py-2" style={{ borderColor: 'var(--m3s-border)' }}>
              <Link to={path(entry.id)} className="inline-flex min-h-11 items-center break-words font-semibold underline">{entry.term}{entry.sourceLanguage && entry.sourceLanguage !== language && ' (FR)'}</Link>
              <p lang={(entry.sourceLanguage || language).toLowerCase()} className="break-words pb-2 text-sm">{entry.shortDefinition}</p>
            </li>)}
          </ul>
        </section>)}
      </div>
      {pages > 1 && <nav aria-label={t.page} className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} className="m3s-secondary-button min-h-11 px-3" onClick={() => changePage(page - 1)}>{t.previous}</button>
        <span aria-live="polite">{t.page} {page} / {pages}</span>
        <button type="button" disabled={page >= pages} className="m3s-secondary-button min-h-11 px-3" onClick={() => changePage(page + 1)}>{t.next}</button>
      </nav>}
      {registry && <p className="text-sm">
        <a className="inline-flex min-h-11 items-center underline" href={'https://docs.google.com/document/d/' + registry.documentId + '/edit' + (registry.edition?.tabId ? '?tab=' + encodeURIComponent(registry.edition.tabId) : '')}>{t.reference} · {registry.sourceId}</a>
        {' · '}{new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date((registry.edition?.date || registry.reviewed) + 'T00:00:00Z'))}
      </p>}
    </>}
    {!current && <button type="button" className="m3s-secondary-button min-h-11 px-3" onClick={onReturn}>{returnLabel}</button>}
  </section>;
}
