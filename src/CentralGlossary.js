import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GlossaryEntryPanel } from './GlossaryHelp';
import { canonicalTermId, centralTermIds, resolveGlossaryTerm, useCentralRegistry } from './centralGlossaryRegistry';

const labels = {
  FR: { title: 'Glossaire central 2SG', search: 'Rechercher dans le glossaire central', choose: 'Choisir un terme', results: 'termes', empty: 'Aucun terme trouvé.', loading: 'Chargement des fiches documentaires…', unavailable: 'Les fiches documentaires sont temporairement indisponibles. Les termes du site restent consultables.', unknown: 'Identifiant de fiche introuvable.', reference: 'Document de référence', index: 'Tous les termes' },
  DE: { title: 'Zentrales 2SG-Glossar', search: 'Im zentralen Glossar suchen', choose: 'Begriff auswählen', results: 'Begriffe', empty: 'Keine Begriffe gefunden.', loading: 'Dokumentationseinträge werden geladen…', unavailable: 'Die Dokumentationseinträge sind vorübergehend nicht verfügbar. Die Begriffe der Website können weiterhin gelesen werden.', unknown: 'Eintragskennung nicht gefunden.', reference: 'Referenzdokument', index: 'Alle Begriffe' },
  EN: { title: '2SG Central Glossary', search: 'Search the central glossary', choose: 'Choose a term', results: 'terms', empty: 'No matching terms.', loading: 'Loading documentary entries…', unavailable: 'Documentary entries are temporarily unavailable. Site terms are still available.', unknown: 'Entry identifier not found.', reference: 'Reference document', index: 'All terms' },
};
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export default function CentralGlossary({ termId, language, returnTo, onReturn, returnLabel, navigate }) {
  const t = labels[language] || labels.FR;
  const { registry, failed } = useCentralRegistry();
  const [query, setQuery] = useState('');
  const options = centralTermIds(registry).map(id => ({ id, entry: resolveGlossaryTerm(id, language, registry) }))
    .filter(({ entry }) => entry && fold(entry.term + ' ' + entry.id + ' ' + entry.shortDefinition).includes(fold(query.trim())))
    .sort((a, b) => a.entry.term.localeCompare(b.entry.term, language));
  const currentId = canonicalTermId(termId);
  const current = termId && resolveGlossaryTerm(currentId, language, registry);
  const path = id => {
    const params = new URLSearchParams({ tab: 'knowledge' });
    if (id) params.set('term', id); else params.set('register', 'central');
    if (returnTo) params.set('returnTo', returnTo);
    return '/ged?' + params.toString();
  };
  return <section className="m3s-panel min-w-0 space-y-4 p-5" aria-label={t.title}>
    <h2 className="m3s-page-title">{t.title}{registry && ' · ' + registry.version}</h2>
    {registry && <p>{t.reference} · {registry.sourceId} · {registry.entries.length} {t.results} · {new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(registry.reviewed + 'T00:00:00Z'))}</p>}
    {!registry && <p role="status">{failed ? t.unavailable : t.loading}</p>}
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      <input aria-label={t.search} placeholder={t.search} className="m3s-field min-w-0 w-full px-3" type="search" value={query} onChange={event => setQuery(event.target.value)} />
      <select className="m3s-field min-w-0 w-full px-3" aria-label={t.choose} value={options.some(item => item.id === currentId) ? currentId : ''}
        onChange={event => { setQuery(''); navigate(path(event.target.value)); }}>
        <option value="">{t.choose} ({options.length === 1 ? { FR: '1 terme', DE: '1 Begriff', EN: '1 term' }[language] : options.length + ' ' + t.results})</option>
        {options.map(({ id, entry }) => <option key={id} value={id}>{entry.term}</option>)}
      </select>
    </div>
    {!options.length && <p>{t.empty}</p>}
    {query.trim() && options.length > 0 && <ul className="max-h-64 overflow-y-auto">
      {options.map(({ id, entry }) => <li key={id}><Link to={path(id)} className="inline-flex min-h-11 items-center underline" onClick={() => setQuery('')}>{entry.term}</Link></li>)}
    </ul>}
    {current && <GlossaryEntryPanel termId={current.id} resolvedEntry={current} language={language} onReturn={onReturn} returnLabel={returnLabel} />}
    {termId && !current && registry && <p role="status">{t.unknown}</p>}
    {!current && <button type="button" className="m3s-secondary-button px-3 py-2" onClick={onReturn}>{returnLabel}</button>}
    {registry && <p><a href={current?.documentUrl || 'https://docs.google.com/document/d/' + registry.documentId + '/edit'}
      className="inline-flex min-h-11 items-center underline">{t.reference} · {registry.sourceId}</a></p>}
  </section>;
}
