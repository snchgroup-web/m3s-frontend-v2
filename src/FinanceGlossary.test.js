import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import FinanceGlossary, { FINANCE_GLOSSARY_GROUPS, getFinanceGlossaryTerms } from './FinanceGlossary';
import { financeGlossaryNotes } from './financeGlossaryNotes';
import { GLOSSARY_CONTEXT_IDS } from './glossaryContext';

test.each(['FR', 'DE', 'EN'])('keeps all ten approved terms and the reference rate separate in %s', language => {
  const terms = getFinanceGlossaryTerms(language);
  const validatedTerms = terms.filter(term => term.status === 'validated');

  expect(terms).toHaveLength(10);
  expect(validatedTerms).toHaveLength(10);
  expect(terms.map(term => term.id)).not.toContain('FIN-TAUX-CHANGE-REFERENCE');
  terms.forEach(term => {
    expect(term.id).toMatch(/^(FIN|DATA)-/);
    expect(term.term).toBeTruthy();
    expect(term.shortDefinition).toBeTruthy();
    expect(term.detailedDefinition).toBeTruthy();
  });
  expect(terms.filter(term => term.version === 'V5.3')).toHaveLength(5);
  expect(terms.filter(term => term.version === 'V5.8')).toHaveLength(5);
});

test('shows the validated status and opens the stable central entry', () => {
  render(<FinanceGlossary language="FR" />);

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'taux de change' } });
  fireEvent.click(screen.getByRole('button', { name: /^Taux de change appliqué/i }));

  expect(screen.getByText('Définition validée')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Taux de change de référence' })).toHaveAttribute(
    'href', '/ged?tab=knowledge&term=FIN-TAUX-CHANGE-REFERENCE&returnTo=finance-glossary'
  );
  expect(screen.getByText('FIN-TAUX-CHANGE-APPLIQUE')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Examiner dans le Glossaire central' })).toHaveAttribute(
    'href',
    '/ged?tab=knowledge&term=FIN-TAUX-CHANGE-APPLIQUE&returnTo=finance-glossary'
  );
});

test('shows an approved architecture term and keeps its stable central link', () => {
  render(<FinanceGlossary language="FR" />);

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'agrégat global' } });
  fireEvent.click(screen.getByRole('button', { name: /^Agrégat global/i }));

  expect(screen.getByText('Définition validée')).toBeInTheDocument();
  expect(screen.getByText('FIN-AGREGAT-GLOBAL')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Examiner dans le Glossaire central' })).toHaveAttribute(
    'href',
    '/ged?tab=knowledge&term=FIN-AGREGAT-GLOBAL&returnTo=finance-glossary'
  );
});

test('renders the German function title without a French fallback', () => {
  render(<FinanceGlossary language="DE" />);
  expect(screen.getByRole('heading', { level: 2, name: 'Glossar Finanzen' })).toBeInTheDocument();
  expect(screen.getByText('Validierte Definition')).toBeInTheDocument();
  expect(screen.queryByText('Définition validée')).not.toBeInTheDocument();
});

test('each Finance entry has usage notes in each site language and links to existing related terms', () => {
  const ids = FINANCE_GLOSSARY_GROUPS.flatMap(group => group.termIds);
  expect(Object.keys(financeGlossaryNotes).sort()).toEqual([...ids].sort());
  for (const note of Object.values(financeGlossaryNotes)) {
    for (const language of ['FR', 'DE', 'EN']) {
      expect(note[language].context).toBeTruthy();
      expect(Object.keys(note[language]).sort()).toEqual(Object.keys(note.FR).sort());
    }
    for (const id of note.relatedIds) expect(GLOSSARY_CONTEXT_IDS).toContain(id);
  }
});
