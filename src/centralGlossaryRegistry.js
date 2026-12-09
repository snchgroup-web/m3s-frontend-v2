import { useEffect, useState } from 'react';
import api from './api';
import { getGlossaryContextEntry, GLOSSARY_CONTEXT_IDS } from './glossaryContext';
import { financeGlossaryNotes } from './financeGlossaryNotes';

// Preserve the addresses already used by the functional glossaries.
const aliases = new Map([
  ['KM-GED', 'DOC-GED'],
  ['KM-KNOWLEDGE-MANAGEMENT', 'DOC-KNOWLEDGE-MANAGEMENT'],
  ['ADM-PROCESSUS', 'OPS-PROCESSUS'],
  ['ADM-PROCEDURE', 'OPS-PROCEDURE'],
  ['RH-FONCTION-ENTREPRISE', 'ORG-FONCTION-ENTREPRISE'],
]);
const localIds = new Map(Array.from(aliases, ([local, central]) => [central, local]));
export const canonicalTermId = id => aliases.get(id) || id;

export function useCentralRegistry() {
  const [state, setState] = useState({ registry: null, failed: false });
  useEffect(() => {
    const controller = new AbortController();
    async function read() {
      try {
        const registry = await api.getCentralGlossary(controller.signal);
        if (registry?.sourceId !== 'DOC_000178' || !Array.isArray(registry.entries) || !registry.entries.length) throw new Error('Invalid glossary');
        if (!controller.signal.aborted) setState({ registry, failed: false });
      } catch {
        if (!controller.signal.aborted) setState({ registry: null, failed: true });
      }
    }
    read();
    return () => controller.abort();
  }, []);
  return state;
}

export function resolveGlossaryTerm(id, language, registry) {
  const canonical = canonicalTermId(id);
  const local = getGlossaryContextEntry(localIds.get(canonical) || canonical, language);
  const usage = financeGlossaryNotes[canonical];
  const record = registry?.entries.find(item => item.id === canonical);
  if (!record) return local ? { ...local, id, usage: usage?.[language], relatedIds: usage?.relatedIds } : null;
  const translation = record.translations[language];
  const useLocal = local?.status === 'validated' && translation?.status !== 'validated';
  const source = useLocal ? local : (translation || record.translations.FR);
  return {
    ...source,
    id,
    usage: usage?.[language],
    relatedIds: usage?.relatedIds,
    version: useLocal ? local.version : registry.version,
    sourceLanguage: !useLocal && !translation ? 'FR' : language,
    documentDetails: { domain: record.domain, ...record.details },
    documentUrl: 'https://docs.google.com/document/d/' + registry.documentId + '/edit#heading=' + encodeURIComponent(record.heading),
  };
}

export function centralTermIds(registry) {
  return [...new Set([...GLOSSARY_CONTEXT_IDS.map(canonicalTermId), ...(registry?.entries || []).map(e => e.id)])];
}
