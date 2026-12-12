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
