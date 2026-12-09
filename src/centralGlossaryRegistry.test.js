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
