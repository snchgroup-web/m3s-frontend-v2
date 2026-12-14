import { canonicalTermId, centralTermIds, resolveGlossaryTerm } from './centralGlossaryRegistry';

const fr = { term: 'Exemple', shortDefinition: 'Définition courte', detailedDefinition: 'Définition détaillée', status: 'validated' };
const registry = {
  version: 'V5.2', documentId: 'native-document', entries: [
    { id: 'RH-COMPETENCE', heading: 'h.skill', translations: { FR: fr } },
    { id: 'DOC-GED', heading: 'h.ged', translations: { FR: { ...fr, status: 'candidate' } } },
    { id: 'EXAMPLE-NEW', heading: 'h.new', translations: { FR: fr } },
  ],
};

test('unifies overlapping records and older functional IDs without weakening validated site definitions', () => {
  const ids = centralTermIds(registry);
  expect(ids.filter(x => x === 'RH-COMPETENCE')).toHaveLength(1);
  expect(ids).toContain('EXAMPLE-NEW');
  expect(ids).not.toContain('KM-GED');
  expect(canonicalTermId('KM-GED')).toBe('DOC-GED');
  expect(resolveGlossaryTerm('KM-GED', 'FR', registry)).toMatchObject({ id: 'KM-GED', status: 'validated', documentUrl: expect.stringContaining('#heading=h.ged') });
  expect(resolveGlossaryTerm('RH-COMPETENCE', 'FR', registry)).toMatchObject({ term: 'Exemple', status: 'validated' });
});
test('marks the source language for an untranslated documentary term and retains local entries on failure', () => {
  expect(resolveGlossaryTerm('EXAMPLE-NEW', 'EN', registry)).toMatchObject({ sourceLanguage: 'FR', documentUrl: expect.stringContaining('#heading=h.new') });
  expect(resolveGlossaryTerm('DB-FRAICHEUR', 'DE', null)).toMatchObject({ term: 'Aktualität' });
  expect(resolveGlossaryTerm('undefined-id', 'FR', registry)).toBeNull();
});

test.each(['FR', 'DE', 'EN'])('keeps one entry, the current GED anchor and localised usage in %s', language => {
  const entry = {
    id: 'OPS-PROCEDURE', heading: 'h.legacy', details: { context: 'Ancien contexte' },
    translations: { [language]: { ...fr, usage: { context: language, example: 'T1' } } },
    edition: { date: '2026-12-14', tabId: 't.release', heading: 'h.current' },
    relatedIds: ['OPS-PROCESSUS'],
  };
  const current = { ...registry, entries: [...registry.entries, entry] };
  expect(centralTermIds(current).filter(id => id === entry.id)).toHaveLength(1);
  const resolved = resolveGlossaryTerm('ADM-PROCEDURE', language, current);
  expect(resolved).toMatchObject({
    id: 'ADM-PROCEDURE', version: '2026-12-14', status: 'validated', sourceLanguage: language,
    usage: { context: language, example: 'T1' }, relatedIds: ['OPS-PROCESSUS'],
    documentUrl: 'https://docs.google.com/document/d/native-document/edit?tab=t.release#heading=h.current',
  });
});

test('translating a link label does not approve the target or translate its definition', () => {
  const current = { ...registry, entries: [{
    id: 'GOUV-VALIDATION-HUMAINE', heading: 'h.external', relatedLabels: { DE: 'Freigabe' },
    translations: { FR: { ...fr, status: 'candidate' } },
  }] };
  expect(resolveGlossaryTerm('GOUV-VALIDATION-HUMAINE', 'DE', current)).toMatchObject({
    relatedLabel: 'Freigabe', sourceLanguage: 'FR', status: 'candidate',
  });
  expect(resolveGlossaryTerm('FIN-TAUX-CHANGE-REFERENCE', 'FR', current).status).toBe('candidate');
});
