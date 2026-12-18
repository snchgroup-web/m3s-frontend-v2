import { useEffect, useState } from 'react';
import { BrickWall, Landmark, Waves } from 'lucide-react';
import api from './api';

const COPY = {
  FR: {
    loading: 'Lecture du registre des incidents…',
    unavailable: 'Registre des incidents indisponible. Aucun état antérieur affiché.',
    partial: 'Vue partielle. Certaines fiches ne sont pas disponibles.',
    source: 'Registre des dossiers M3S',
    type: 'Incident Villa LR1',
    review: 'État des travaux à vérifier dans le registre',
    reviewNext: 'Vérifier le dernier point documenté avant toute action.',
    windows: ['Avants de fenêtres', 'Reprise et peinture terminées',
      'Infiltrations aux ouvertures. L’étanchéité a été contrôlée après la pluie.',
      'Suivi documentaire uniquement. Rapprocher les reçus des matériaux, de la peinture et du solde sans compter deux fois les acomptes.'],
    water: ['Mini-forage · alimentation en eau', 'Remplacement clôturé · eau rétablie',
      'Le débit a été vérifié. La protection du mini-forage est suivie séparément.',
      'Identifier la tranche couverte par le reçu et la preuve de la protection dans le transfert groupé.'],
    wall: ['Reconstruction du mur', 'Reconstruction terminée et réglée',
      'Distinguer la reconstruction après effondrement de la construction initiale.',
      'Suivi documentaire uniquement. Séparer les travaux des formalités et rattacher les pièces du règlement effectué.']
  },
  EN: {
    loading: 'Reading the incident register…',
    unavailable: 'Incident register unavailable. Earlier statuses are hidden.',
    partial: 'Partial view. Some records are unavailable.',
    source: 'M3S case register',
    type: 'Villa LR1 incident',
    review: 'Check the work status in the register',
    reviewNext: 'Check the latest documented status before taking action.',
    windows: ['Window awnings', 'Repairs and painting completed',
      'Water ingress around the windows. Watertightness was checked after rainfall.',
      'Documentation only. Match receipts for materials, paint and the balance without counting deposits twice.'],
    water: ['Mini-borehole · water supply', 'Replacement completed · water restored',
      'The flow rate was checked. Protection of the borehole is tracked separately.',
      'Identify the instalment covered by the receipt and the evidence for the protective work in the combined transfer.'],
    wall: ['Wall reconstruction', 'Reconstruction completed and paid for',
      'Distinguish reconstruction after the collapse from the original construction.',
      'Documentation only. Separate construction costs from administrative fees and link proof of payment.']
  },
  DE: {
    loading: 'Vorfallsregister wird geladen…',
    unavailable: 'Vorfallsregister nicht verfügbar. Frühere Stände werden ausgeblendet.',
    partial: 'Teilansicht. Einige Einträge sind nicht verfügbar.',
    source: 'M3S-Aktenregister',
    type: 'Vorfall Villa LR1',
    review: 'Stand der Arbeiten im Register prüfen',
    reviewNext: 'Vor weiteren Schritten den zuletzt dokumentierten Stand prüfen.',
    windows: ['Fenstervordächer', 'Instandsetzung und Anstrich abgeschlossen',
      'Wassereintritt an den Fenstern. Die Dichtheit wurde nach dem Regen geprüft.',
      'Nur Dokumentation. Belege für Material, Anstrich und Restzahlung abgleichen und Anzahlungen nur einmal berücksichtigen.'],
    water: ['Mini-Bohrung · Wasserversorgung', 'Ersatz abgeschlossen · Wasserversorgung wiederhergestellt',
      'Der Durchfluss wurde geprüft. Der Schutz der Bohrung wird separat nachverfolgt.',
      'Die belegte Teilzahlung und den Nachweis für die Schutzarbeiten in der Sammelüberweisung ermitteln.'],
    wall: ['Wiederaufbau der Mauer', 'Wiederaufbau abgeschlossen und bezahlt',
      'Den Wiederaufbau nach dem Einsturz vom ursprünglichen Bau unterscheiden.',
      'Nur Dokumentation. Baukosten von Verwaltungsgebühren trennen und Zahlungsbelege zuordnen.']
  }
};

const CARDS = [
  { id: 'windows', icon: Landmark, confidentiality: 'internal', tone: 'border-blue-800 bg-blue-950/20 text-blue-300' },
  { id: 'water', icon: Waves, confidentiality: 'internal', tone: 'border-cyan-800 bg-cyan-950/20 text-cyan-300' },
  { id: 'wall', icon: BrickWall, confidentiality: 'restricted', tone: 'border-amber-800 bg-amber-950/20 text-amber-300' }
];

export const formatCheckpoint = (date, language) => new Intl.DateTimeFormat(
  language === 'DE' ? 'de-CH' : language === 'EN' ? 'en-GB' : 'fr-CH',
  { day: '2-digit', month: '2-digit', year: 'numeric' }
).format(new Date(`${date}T12:00:00`));

export function usePortfolioIncidents(language) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let controller;
    const refresh = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setResult(null);
      try {
        const response = await api.getPortfolioIncidents({ signal });
        if (!signal.aborted) setResult(response?.success && Array.isArray(response.data) ? response : false);
      } catch {
        if (!signal.aborted) setResult(false);
      }
    };
    const onVisible = () => { if (!document.hidden) refresh(); };
    refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', refresh);
    return () => {
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', refresh);
    };
  }, []);
  const t = COPY[language] || COPY.FR;
  const records = [];
  for (const card of CARDS) {
    const row = result?.data?.find(entry => entry?.id === card.id);
    if (!row || !['completed', 'review'].includes(row.status) || !/^\d{4}-\d{2}-\d{2}$/.test(row.checkedOn)
      || !Number.isFinite(Date.parse(row.checkedOn))) continue;
    const [title, status, summary, next] = t[card.id];
    const known = row.status === 'completed';
    records.push({
      ...card, type: t.type, title, checkedOn: row.checkedOn, source: t.source,
      status: known ? status : t.review,
      summary: known ? summary : t.type,
      next: known ? next : t.reviewNext
    });
  }
  const notice = result === null ? t.loading : !records.length ? t.unavailable
    : result.partial || records.length !== result.data.length ? t.partial : '';
  return { records, notice };
}
