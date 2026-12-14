import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ServiceCatalogue, { catalogueLoginPath } from './ServiceCatalogue';

let mockSearch;
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useLocation: () => ({ search: mockSearch }),
  useNavigate: () => mockNavigate
}), { virtual: true });

beforeEach(() => mockNavigate.mockReset());

const cases = [
  ['formation-ia', 'FORMATION_DIGITALE', 'Répondre à un client avec l’IA'],
  ['dossier-client', 'ACCOMPAGNEMENT_DIGITAL', 'Du reçu au dossier client'],
  ['veille-mesure', 'VEILLE', 'Veille sur mesure pour décider']
];

test.each(cases)('preserves one selection across both preparation views for %s', (key, code, name) => {
  mockSearch = '?tab=prospects&prestation=' + key;
  const view = render(<ServiceCatalogue language="FR" area="crm" />);
  expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1);
  expect(screen.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Besoin à qualifier')).toBeVisible();
  expect(screen.getByText(new RegExp('^' + code))).toBeVisible();
  if (code === 'VEILLE') expect(screen.getByText(/VEILLE · Usage interne/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /Préparer dans Production/ }));
  expect(mockNavigate).toHaveBeenCalledWith('/production?tab=services&prestation=' + key);
  mockSearch = '?tab=services&prestation=' + key;
  view.rerender(<ServiceCatalogue language="FR" area="production" />);
  expect(screen.getByText('Contrôle attendu')).toBeVisible();
  expect(screen.queryByText('Besoin à qualifier')).not.toBeInTheDocument();
  view.rerender(<ServiceCatalogue language="DE" area="production" />);
  expect(screen.getByText('Prüfung')).toBeVisible();
  view.rerender(<ServiceCatalogue language="EN" area="production" />);
  expect(screen.getByText('How to verify')).toBeVisible();
  expect(screen.getByText(new RegExp('^' + code))).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Qualify in Commercial & CRM' }));
  expect(mockNavigate).toHaveBeenCalledWith('/crm?tab=prospects&prestation=' + key);
  expect(view.container.textContent).not.toMatch(/FCFA|CHF|https?:/);
});

test('unknown keys never select a service or create an order', () => {
  mockSearch = '?tab=prospects&prestation=unknown';
  render(<ServiceCatalogue language="FR" area="crm" />);
  expect(screen.getByRole('status')).toBeVisible();
  expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(3);
  expect(screen.queryByText('Préparer dans Production')).toBeNull();
  expect(mockNavigate).not.toHaveBeenCalled();
});

test('opening, switching and closing keep the local context and use one query key', () => {
  mockSearch = '?tab=services&lang=de&prestation=dossier-client';
  render(<ServiceCatalogue language="FR" area="production" />);
  fireEvent.click(screen.getByRole('button', { name: cases[0][2] }));
  expect(mockNavigate).toHaveBeenCalledWith({ search: '?tab=services&lang=de&prestation=formation-ia' }, { replace: true });
  fireEvent.click(screen.getByRole('button', { name: cases[1][2] }));
  expect(mockNavigate).toHaveBeenCalledWith({ search: '?tab=services&lang=de' }, { replace: true });
});

test.each(cases)('returns to the selected %s view after login', key => {
  for (const [area, tab] of [['production', 'services'], ['crm', 'prospects']]) {
    const params = new URLSearchParams({ tab, prestation: key, extra: 'ignored' });
    expect(catalogueLoginPath(area, params)).toBe('/login?next=' + encodeURIComponent('/' + area + '?tab=' + tab + '&prestation=' + key));
  }
});
test('keeps ordinary login for unrelated or unknown destinations', () => {
  for (const search of ['tab=prospects', 'tab=ventes&prestation=formation-ia', 'tab=prospects&prestation=unknown']) {
    expect(catalogueLoginPath('crm', new URLSearchParams(search))).toBe('/login');
  }
});
