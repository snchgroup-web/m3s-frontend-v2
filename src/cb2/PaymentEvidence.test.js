import React from 'react';
import { render, screen } from '@testing-library/react';
import PaymentEvidence from './PaymentEvidence';
import api from '../api';
jest.mock('../identityClient', () => ({ currentAccessToken: async () => 'synthetic-token', signOutIdentity: jest.fn() }));

const review = { expenseId: 'SIM-1', receipts: 1, readOnly: true, status: 'TO_REVIEW',
  amounts: { currency: 'CHF', total: 101, principal: 100, fees: 1, recipientCurrency: 'XOF', recipient: 64000 } };
const documentRow = { id: 'a'.repeat(64), category: 'finance', documentRole: 'payment_receipt', name: 'Document.pdf', size: 40 };

test('one scoped read, backward compatibility and mismatched expense', async () => {
  const saved = global.fetch;
  const reply = payload => ({ ok: true, json: async () => ({ success: true, documents: [documentRow], ...payload }) });
  try {
    global.fetch = jest.fn().mockResolvedValueOnce(reply({ review })).mockResolvedValueOnce(reply({}))
      .mockResolvedValueOnce(reply({ review: { ...review, expenseId: 'SIM-2' } }));
    expect(await api.getExpenseProofs('SIM-1', { review: true })).toEqual({ rows: [documentRow], review });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toMatch(/expenses\/SIM-1\/documents\?review=1$/);
    expect(fetch.mock.calls[0][1].cache).toBe('no-store');
    expect(await api.getExpenseProofs('SIM-1', { review: true })).toEqual([documentRow]);
    await expect(api.getExpenseProofs('SIM-1', { review: true })).rejects.toThrow();
  } finally { global.fetch = saved; }
});

test.each([['FR','Total payé'],['DE','Gesamtbetrag'],['EN','Total paid']])('localized read-only evidence in %s', (lang, title) => {
  const { rerender } = render(<PaymentEvidence review={review} language={lang}/>);
  expect(screen.getByText(title)).toBeTruthy();
  expect(screen.getAllByText(/CHF/)).toHaveLength(2);
  expect(screen.getAllByText(/XOF/)).toHaveLength(1);
  expect(screen.queryByRole('button')).toBeNull();
  rerender(<PaymentEvidence review={{ ...review, status: 'CHECK_AMOUNT', amounts: null }} language={lang}/>);
  expect(screen.queryByText(/CHF|XOF/)).toBeNull();
});
