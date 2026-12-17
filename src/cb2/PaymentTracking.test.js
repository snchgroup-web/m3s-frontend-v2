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

test('split payments show the shared invoice once, without a confirmation control', async () => {
  const dossier = { saleId:sale.id, invoice:sale.invoice.reference, customer:'C-EXAMPLE', acceptance:'A-EXAMPLE',
    readOnly:true, canConfirm:false, status:'TO_REVIEW', gross:700, net:696, currency:'XOF', fees:4, balance:0, documents:3,
    payments:[{incomeId:'R-A', operator:'One', reference:'P-1', paidOn:'2026-12-17', gross:400, fees:4},
      {incomeId:'R-B', operator:'Two', reference:'P-2', paidOn:'2026-12-17', gross:300, fees:0}] };
  global.fetch=jest.fn().mockResolvedValueOnce(response([]))
    .mockResolvedValueOnce(saleResponse([sale], { decisionRegister:'EMPTY', dossier }));
  render(<PaymentTracking/>);
  fireEvent.click(screen.getByRole('button', {name:/Ventes et factures/}));
  expect(await screen.findByText('Paiements à examiner')).toBeTruthy();
  expect(screen.getAllByText(/F-EXAMPLE/)).toHaveLength(1);
  expect(screen.getByText('P-2')).toBeTruthy();
  expect(screen.queryByRole('button',{name:/confirmer/i})).toBeNull();
  for (const data of [{ ...dossier, fees:undefined }, { ...dossier, payments:[dossier.payments[0],dossier.payments[0]] },
    { ...dossier, invoice:'another' }, { ...dossier, documents:4 }]) {
    global.fetch.mockResolvedValueOnce(saleResponse([sale], { decisionRegister:'EMPTY', dossier:data }));
    expect((await api.getPaymentSales()).dossier).toEqual({saleId:sale.id,status:'CHECK'});
  }
});
