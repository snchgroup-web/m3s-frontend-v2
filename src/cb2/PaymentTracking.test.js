import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PaymentTracking from './PaymentTracking';
import api from '../api';

const mockAuth = { user: { id: 'owner' }, logout: jest.fn() };
jest.mock('../AuthContext', () => ({ useAuth: () => mockAuth }));
jest.mock('../LanguageContext', () => ({ useLanguage: () => ({ language: 'FR' }) }));
jest.mock('../identityClient', () => ({ currentAccessToken: async () => 'synthetic-token', signOutIdentity: jest.fn() }));

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });
const row = { id: 'SIM-1', description: 'Test' };
const response = (expenses, readOnly = true) => ({ ok: true, json: async () => ({ success: true, readOnly, expenses }) });

test('load once, search locally, remove the list on identity change', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce(response([row])).mockRejectedValueOnce(Error('denied'));
  const { rerender } = render(<PaymentTracking/>);
  expect(await screen.findByRole('button', { name: /SIM-1/ })).toBeTruthy();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'other' } });
  expect(screen.queryByText('SIM-1')).toBeNull();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'sim' } });
  expect(screen.getByText('SIM-1')).toBeTruthy();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toMatch(/ged\/private\/payment-reviews$/);
  expect(fetch.mock.calls[0][1].cache).toBe('no-store');
  mockAuth.user = { id: 'other' };
  rerender(<PaymentTracking/>);
  expect(screen.queryByText('SIM-1')).toBeNull();
  expect(await screen.findByRole('alert')).toBeTruthy();
});

test('reject duplicate or missing references and a missing read-only guarantee', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce(response([row, row]))
    .mockResolvedValueOnce(response([{}])).mockResolvedValueOnce(response([row], false));
  for (let i = 0; i < 3; i++) await expect(api.getPaymentReviews()).rejects.toThrow();
});

const sale = { id: 'V-EXAMPLE', acceptedAt: '2026-12-17T12:00:00.000Z', price: 700,
  currency: 'XOF', invoice: { reference: 'F-EXAMPLE', issuedAt: '2026-12-17T13:00:00.000Z' } };
const saleResponse = (sales, extra = {}) => ({ ok: true,
  json: async () => ({ success: true, readOnly: true, canConfirm: false, sales, ...extra }) });

test('open and close read-only sales, refresh on reopen and clear on identity change', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce(response([])).mockResolvedValueOnce(saleResponse([]))
    .mockResolvedValueOnce(saleResponse([sale, { ...sale, id: 'V-OPEN', invoice: null }]))
    .mockResolvedValueOnce(response([]));
  const { rerender } = render(<PaymentTracking/>);
  const button = screen.getByRole('button', {name: /Ventes et factures/});
  fireEvent.click(button);
  expect(await screen.findByText(/Aucune vente acceptée/)).toBeTruthy();
  expect(fetch.mock.calls[1][0]).toMatch(/payment-reviews\/sales$/);
  expect(fetch.mock.calls[1][1].cache).toBe('no-store');
  fireEvent.click(button);
  fireEvent.click(button);
  expect(await screen.findByText(/F-EXAMPLE/)).toBeTruthy();
  expect(screen.getByText(/Facture en attente/)).toBeTruthy();
  expect(screen.getAllByText(/700/)).toHaveLength(2);
  mockAuth.user = { id: 'different' };
  rerender(<PaymentTracking/>);
  expect(screen.queryByText(/F-EXAMPLE/)).toBeNull();
  expect(await screen.findByText(/Aucune dépense/)).toBeTruthy();
});

test('a conflict never appears as an empty sales register and leaves expenses accessible', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce(response([row])).mockResolvedValueOnce({
    ok:false,status:409,json:async()=>({ code:'CB2_REVIEW_REQUIRED' })
  });
  render(<PaymentTracking/>);
  fireEvent.click(screen.getByRole('button', {name: /Ventes et factures/}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/Références à vérifier/);
  expect(screen.getByText('SIM-1')).toBeTruthy();
  expect(screen.queryByText(/Aucune vente acceptée/)).toBeNull();
});

test.each([
  ['EMPTY', 'Aucune décision enregistrée'],
  ['REVIEW_REQUIRED', 'Une vérification est nécessaire'],
  [undefined, 'Registre des décisions indisponible'],
  ['unexpected', 'Registre des décisions indisponible']
])('decision state %s never implies payment or enables confirmation', async (decisionRegister, label) => {
  global.fetch = jest.fn().mockResolvedValueOnce(response([]))
    .mockResolvedValueOnce(saleResponse([], { decisionRegister }));
  render(<PaymentTracking/>);
  fireEvent.click(await screen.findByRole('button', { name: /Ventes et factures/ }));
  expect(await screen.findByText(new RegExp(label))).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Confirmer|Valider/ })).toBeNull();
});

test('reject ambiguous, partial or writable responses', async () => {
  for (const payload of [saleResponse([sale, sale]), saleResponse([sale, {...sale,id:'V-OTHER'}]),
    saleResponse([{ ...sale, price:null }]), saleResponse([sale], {canConfirm:true}),
    saleResponse([sale], {readOnly:false}), saleResponse([{ ...sale, invoice:{} }])]) {
    global.fetch = jest.fn().mockResolvedValueOnce(payload);
    await expect(api.getPaymentSales()).rejects.toThrow();
  }
});
