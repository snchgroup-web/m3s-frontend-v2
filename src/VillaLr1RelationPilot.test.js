import { render, screen } from '@testing-library/react';
import VillaLr1RelationPilot from './VillaLr1RelationPilot';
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

test('maps the documented Villa LR1 state without inventing identifiers', async () => {
  render(<VillaLr1RelationPilot language="FR" />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);

  expect(screen.getByRole('heading', { name: 'Cas pilote : Villa LR1' })).toBeInTheDocument();
  expect(screen.getByText('Reprise et peinture terminées')).toBeInTheDocument();
  expect(screen.getByText('Remplacement clôturé · eau rétablie')).toBeInTheDocument();
  expect(screen.getByText(/ne crée aucun identifiant technique/)).toBeInTheDocument();
  expect(screen.getByText(/1 actif → plusieurs interventions/)).toBeInTheDocument();
});

test('renders the English case with governed assignments', async () => {
  render(<VillaLr1RelationPilot language="EN" />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);

  expect(screen.getByRole('heading', { name: 'Pilot case: Villa LR1' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Unambiguous responsibilities' })).toBeInTheDocument();
  expect(screen.getByText(/linked through assignments/)).toBeInTheDocument();
});

test('renders the German finishing work separately', async () => {
  render(<VillaLr1RelationPilot language="DE" />);
  await screen.findByText(/Reprise et peinture terminées|Repairs and painting completed|Instandsetzung und Anstrich abgeschlossen/);

  expect(screen.getByRole('heading', { name: 'Pilotfall: Villa LR1' })).toBeInTheDocument();
  expect(screen.getByText('Instandsetzung und Anstrich abgeschlossen')).toBeInTheDocument();
  expect(screen.getByText(/Schutz der Bohrung wird separat/)).toBeInTheDocument();
});
