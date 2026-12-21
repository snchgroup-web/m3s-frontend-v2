import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from './LanguageContext';
import Boussole from './Boussole';
import { api } from './api';

jest.mock('./api', () => ({
  api: { getBoussoleArtifact: jest.fn() }
}));

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useLocation: jest.fn(() => ({ hash: '' }))
}), { virtual: true });

beforeEach(() => {
  require('react-router-dom').useLocation.mockReturnValue({ hash: '' });
  api.getBoussoleArtifact.mockResolvedValue(new Blob(['<html>Boussole</html>'], { type: 'text/html' }));
  URL.createObjectURL = jest.fn(() => 'blob:m3s-boussole');
  URL.revokeObjectURL = jest.fn();
});

test('loads and releases the protected compass artifact with the active language', async () => {
  localStorage.setItem('language', 'FR');

  const { unmount } = render(
    <LanguageProvider>
      <Boussole />
    </LanguageProvider>
  );

  expect(screen.getByRole('heading', { name: /Boussole globale 2SG \/ M3S/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Revenir au tableau de bord/i })).toBeInTheDocument();
  const documentFrame = await screen.findByTitle(/Boussole globale 2SG \/ M3S/i);
  expect(screen.getByText('Référentiel pédagogique · V3.4 · 03.10.2026')).toBeInTheDocument();
  expect(documentFrame.getAttribute('sandbox')).not.toContain('allow-same-origin');
  expect(documentFrame).toHaveAttribute('src', 'blob:m3s-boussole#fr/overview');
  expect(documentFrame).not.toHaveAttribute('srcdoc');
  expect(api.getBoussoleArtifact).toHaveBeenCalledTimes(1);

  unmount();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:m3s-boussole');
});

test.each([
  ['#fr/access-20260924', 'access-20260924'],
  ['#en/access-20260924', 'access-20260924'],
  ['#fr/unknown-section', 'overview'],
  ['#fr/<script>', 'overview']
])('only accepts known deep-link sections: %s', async (hash, section) => {
  localStorage.setItem('language', 'FR');
  require('react-router-dom').useLocation.mockReturnValue({ hash });
  render(<LanguageProvider><Boussole /></LanguageProvider>);
  expect(await screen.findByTitle(/Boussole globale 2SG \/ M3S/i))
    .toHaveAttribute('src', `blob:m3s-boussole#fr/${section}`);
});

test('offers a retry when the protected artifact cannot be loaded', async () => {
  api.getBoussoleArtifact
    .mockRejectedValueOnce(new Error('unavailable'))
    .mockResolvedValueOnce(new Blob(['<html>Boussole</html>'], { type: 'text/html' }));

  render(
    <LanguageProvider>
      <Boussole />
    </LanguageProvider>
  );

  fireEvent.click(await screen.findByRole('button', { name: /Réessayer/i }));
  await waitFor(() => expect(api.getBoussoleArtifact).toHaveBeenCalledTimes(2));
  expect(await screen.findByTitle(/Boussole globale 2SG \/ M3S/i)).toBeInTheDocument();
});

test.each([
  ['FR', 'Référentiel pédagogique', 'applications'],
  ['DE', 'Pädagogische Referenz', 'applications'],
  ['EN', 'Learning reference', 'applications'],
  ['FR', 'Référentiel pédagogique', 'evolution']
])('displays the protected release and opens %s in the active language for %s / %s', async (language, label, section) => {
  localStorage.setItem('language', language);
  require('react-router-dom').useLocation.mockReturnValue({ hash: '#fr/' + section });
  api.getBoussoleArtifact.mockResolvedValueOnce({
    slice: () => ({ text: async () => '<meta name="m3s-boussole" content="3.5|2026-12-21">' })
  });
  render(<LanguageProvider><Boussole /></LanguageProvider>);
  expect(await screen.findByText(label + ' · V3.5 · 21.12.2026')).toBeInTheDocument();
  const frame = screen.getByTitle(/Boussole globale|Globaler Kompass|Global Compass/);
  expect(frame).toHaveAttribute('src', 'blob:m3s-boussole#' + language.toLowerCase() + '/' + section);
  expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-popups allow-downloads');
});
