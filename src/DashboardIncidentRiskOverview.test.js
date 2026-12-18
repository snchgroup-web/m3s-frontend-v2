import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import DashboardIncidentRiskOverview from './DashboardIncidentRiskOverview';
import api from './api';

jest.mock('./api', () => ({ getPortfolioIncidents: jest.fn() }));
beforeEach(() => {
  api.getPortfolioIncidents.mockResolvedValue({
    success: true, partial: false,
    data: ['windows', 'water', 'wall'].map(id => ({
      id, checkedOn: '2026-01-10', status: 'completed'
    }))
  });
});

test('shows sourced Villa LR1 cases without publishing a global incident total', async () => {
  render(<DashboardIncidentRiskOverview language="FR" onNavigate={jest.fn()} />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);

  expect(screen.getByRole('heading', { name: 'Incidents & Risques' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Avants de fenêtres' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Mini-forage · alimentation en eau' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Dossier juridique Villa LR1' })).toBeInTheDocument();
  expect(screen.getByText('Cas de référence affichés · aucun total global publié')).toBeInTheDocument();
  expect(screen.queryByText(/A\. Kane|M\. Kane/i)).not.toBeInTheDocument();
});

test('keeps the legal file protected and routes users to the governed source', async () => {
  const onNavigate = jest.fn();
  render(<DashboardIncidentRiskOverview language="FR" onNavigate={onNavigate} />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);

  expect(screen.getByText('Dossier signalé · détails protégés')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Dossier juridique Villa LR1').closest('article').querySelector('button'));
  expect(onNavigate).toHaveBeenCalledWith('/administration?tab=compliance&returnTo=dashboard&dashboardView=incidents#compliance-register');
});

test.each([
  ['EN', 'Incidents & Risks', 'Villa LR1 legal file'],
  ['DE', 'Vorfälle & Risiken', 'Rechtsakte Villa LR1']
])('renders the protected cross-functional view in %s', async (language, title, legalTitle) => {
  render(<DashboardIncidentRiskOverview language={language} onNavigate={jest.fn()} />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);
  expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: legalTitle })).toBeInTheDocument();
});

test('never restores obsolete tasks when the register fails or access is limited', async () => {
  api.getPortfolioIncidents.mockRejectedValueOnce(new Error('offline'));
  const { unmount } = render(<DashboardIncidentRiskOverview />);
  await screen.findByText(/Registre des incidents indisponible/);
  expect(screen.queryByText(/peinture restante|protection à terminer|Reconstruction du mur/i)).toBeNull();
  unmount();
  const row = { id: 'water', status: 'completed', checkedOn: '2026-01-05' };
  api.getPortfolioIncidents.mockResolvedValueOnce({ success: true, data: [row, row] });
  render(<DashboardIncidentRiskOverview />);
  await screen.findByText('Remplacement clôturé · eau rétablie');
  expect(screen.getAllByText('Mini-forage · alimentation en eau')).toHaveLength(1);
  expect(screen.queryByText('Reconstruction du mur')).toBeNull();
  expect(screen.getByText(/Vue partielle/)).toBeInTheDocument();
});

test('each incident gets its own card and the legal file keeps its own route', async () => {
  const onNavigate = jest.fn();
  render(<DashboardIncidentRiskOverview onNavigate={onNavigate} />);
  const wall = await screen.findByText('Reconstruction du mur');
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.getByText('Reconstruction terminée et réglée')).toBeInTheDocument();
  fireEvent.click(wall.closest('article').querySelector('button'));
  expect(onNavigate).toHaveBeenCalledWith('/administration?tab=overview&returnTo=dashboard&dashboardView=incidents#administration-portfolio');
});
