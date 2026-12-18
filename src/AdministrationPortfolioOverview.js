import React, { useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  FileCheck2,
  FolderKanban,
  RefreshCw,
  Scale,
  UsersRound,
  ClipboardList,
  BookOpenText
} from 'lucide-react';
import { formatCheckpoint, usePortfolioIncidents } from './usePortfolioIncidents';

export const ADMINISTRATION_PORTFOLIO_AS_OF = '2026-10-14';

const COPY = {
  FR: {
    eyebrow: 'PORTEFEUILLE · POINTS SOURCÉS',
    title: 'Grands dossiers et chantiers',
    intro: "Cette vue rassemble les dossiers transversaux à piloter. Elle montre le dernier état documenté, pas un avancement supposé en temps réel.",
    asOf: 'Autres dossiers · état au',
    lastChecked: 'Dernière vérification',
    nextAction: 'Prochaine action',
    source: 'Source de l’état affiché',
    openRh: 'Ouvrir les ressources RH',
    show: 'Afficher le point documenté',
    hide: 'Masquer le point documenté',
    protectedNotice: 'Les détails de ce dossier ne sont pas intégrés au navigateur. Ils devront être chargés depuis une source autorisée.',
    confidentiality: { internal: 'Interne', restricted: 'Restreint' },
    items: {
      tfx: {
        type: 'Outil transversal',
        title: 'TFX · taux de change',
        status: 'Règle documentée · raccordement à poursuivre',
        summary: 'Le taux courant sert d’indicateur ; chaque opération conserve le taux réellement appliqué, sa date et sa source.',
        next: 'Raccorder la source TFX courante sans réécrire les taux historiques des prestataires.',
        source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md'
      },
      legal: {
        type: 'Dossier protégé',
        title: 'LEGAL · accès restreint',
        status: 'Métadonnées protégées',
        summary: 'Le détail du dossier reste conservé hors du bundle client.'
      },
      directors: {
        type: 'Gouvernance documentaire',
        title: 'Documents directeurs',
        status: 'Inventaire à consolider',
        summary: 'Les sources stratégiques courantes sont identifiées, mais leurs preuves de validation, signature ou adoption restent distinctes.',
        next: 'Compléter les métadonnées et preuves manquantes sans promouvoir ni réécrire les sources.',
        source: 'M3S_JOURNAL_DE_BORD_2026-08-14.md'
      },
      references: {
        type: 'Gouvernance documentaire',
        title: 'Référentiels fonctionnels',
        status: 'Alignement à planifier',
        summary: 'Les principaux référentiels existent ; plusieurs sont antérieurs aux derniers documents stratégiques.',
        next: 'Établir l’ordre d’alignement, le propriétaire, la version maîtresse et la preuve de validation de chaque référentiel.',
        source: 'M3S_PLAN_ALIGNEMENT_REFERENTIEL_FONCTIONNEL_2026-07-05.md · contrôlé le 14-08-2026'
      },
      proximityRh: {
        type: 'Pilotage RH et capitalisation', title: 'RH de proximité',
        status: 'Processus lié cadré · formalités à qualifier',
        summary: 'Dossier, heures, préparation de paie, paiement externe, confirmation et contrôle restent liés. Le pilote sert de socle, pas de modèle nominatif à copier chez un tiers.',
        next: 'Préciser pour chaque cas les responsabilités, données minimales et règles de conservation ; suivre les réponses institutionnelles sans refaire les essais acquis.',
        source: 'RH_PROXIMITE_KIT_CANDIDAT.md · V0.5 · 14-10-2026'
      },
      rhTools: {
        type: 'Outils de proximité', title: 'Outils RH',
        status: 'Outils disponibles · périmètres séparés',
        summary: 'Préparation de paie, générateur de confirmations, espace salarié et contrôle des retours réutilisent les outils existants. Le gestionnaire multi-profils reste distinct de la fiche individuelle.',
        next: 'Maintenir les outils et leurs frontières ; ne pas confondre déclaration de réception, bulletin, paiement et archivage autorisé.',
        source: 'RH_PROXIMITE_CAPITALISATION.md · outils et acquis conservés'
      },
      membersWelcome: {
        type: 'Intégration institutionnelle', title: 'Accueil et livret des membres',
        status: 'Livret V0.4 livré · appropriation à suivre',
        summary: 'Les quatre piliers d’Institution, le Programme global et la Boussole orientent le parcours commun. Fonction, mandat et accès restent distincts ; M3S sert l’institution.',
        next: 'Accompagner la compréhension de 2SG, la prise de fonction et les besoins de formation, sans créer de droits ou signatures automatiques.',
        source: '2SG_LIVRET_ACCUEIL_MEMBRES_V0_4_20261012.html · version livrée conservée'
      },
      daily: {
        type: 'Pilotage quotidien',
        title: 'Daily Intelligence Dashboard',
        status: 'Source maîtresse à stabiliser',
        summary: 'Les livraisons existent, mais mémoire, agenda, journal et priorités doivent provenir d’un état commun et actuel.',
        next: 'Raccorder les composantes éditoriales à une source maîtresse unique avant toute nouvelle extension.',
        source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md'
      }
    }
  },
  EN: {
    eyebrow: 'PORTFOLIO · SOURCED CHECKPOINTS',
    title: 'Major files and workstreams',
    intro: 'This view brings together cross-functional matters to steer. It shows the latest documented state, not assumed real-time progress.',
    asOf: 'Other files · status as of',
    lastChecked: 'Last checked',
    nextAction: 'Next action',
    source: 'Source of the displayed state',
    openRh: 'Open HR resources',
    show: 'Show documented checkpoint',
    hide: 'Hide documented checkpoint',
    protectedNotice: 'Details for this file are not embedded in the browser. They must be loaded from an authorised source.',
    confidentiality: { internal: 'Internal', restricted: 'Restricted' },
    items: {
      proximityRh: { type: 'HR steering and reuse', title: 'Local HR', status: 'Linked process framed · formalities to qualify', summary: 'Dossiers, hours, payroll preparation, external payment, confirmation and review remain connected. The pilot is a foundation, not a named template to copy to a third party.', next: 'Qualify responsibilities, minimal data and retention for each case; follow institutional responses without repeating accepted trials.', source: 'RH_PROXIMITE_KIT_CANDIDAT.md · V0.5 · 14 Oct 2026' },
      rhTools: { type: 'Community tools', title: 'HR tools', status: 'Tools available · separate scopes', summary: 'Payroll preparation, confirmation generator, employee space and return review reuse existing tools. The multi-profile manager remains distinct from the individual sheet.', next: 'Maintain tools and boundaries; distinguish receipt declaration, payslip, payment and authorised archiving.', source: 'RH_PROXIMITE_CAPITALISATION.md · existing tools and accepted work preserved' },
      membersWelcome: { type: 'Institutional onboarding', title: 'Member welcome and booklet', status: 'V0.4 booklet delivered · adoption to follow', summary: 'The four Institution pillars, global Programme and Compass guide the common journey. Function, mandate and access remain distinct; M3S serves the institution.', next: 'Support understanding of 2SG, taking up responsibilities and training needs without automatic rights or signatures.', source: '2SG_LIVRET_ACCUEIL_MEMBRES_V0_4_20261012.html · delivered version preserved' },
      tfx: { type: 'Cross-functional tool', title: 'TFX · exchange rates', status: 'Rule documented · connection pending', summary: 'The current rate is an indicator; each transaction keeps the rate actually applied, its date and its source.', next: 'Connect the current TFX source without rewriting providers’ historical rates.', source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md' },
      legal: { type: 'Protected file', title: 'LEGAL · restricted access', status: 'Protected metadata', summary: 'The detailed file remains outside the client bundle.' },
      directors: { type: 'Document governance', title: 'Governing documents', status: 'Inventory to consolidate', summary: 'Current strategic sources are identified, while evidence of approval, signature or adoption remains separate.', next: 'Complete missing metadata and evidence without promoting or rewriting sources.', source: 'M3S_JOURNAL_DE_BORD_2026-08-14.md' },
      references: { type: 'Document governance', title: 'Functional reference documents', status: 'Alignment to plan', summary: 'The main reference documents exist; several predate the latest strategic documents.', next: 'Set the alignment order, owner, master version and approval evidence for each reference document.', source: 'M3S_PLAN_ALIGNEMENT_REFERENTIEL_FONCTIONNEL_2026-07-05.md · checked 2026-08-14' },
      daily: { type: 'Daily steering', title: 'Daily Intelligence Dashboard', status: 'Master source to stabilise', summary: 'Deliveries exist, but memory, agenda, journal and priorities should come from one shared current state.', next: 'Connect editorial components to a single master source before any further extension.', source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md' }
    }
  },
  DE: {
    eyebrow: 'PORTFOLIO · BELEGTE STÄNDE',
    title: 'Wichtige Akten und Vorhaben',
    intro: 'Diese Ansicht bündelt funktionsübergreifend zu steuernde Themen. Sie zeigt den letzten dokumentierten Stand, keinen angenommenen Echtzeitfortschritt.',
    asOf: 'Weitere Akten · Stand vom',
    lastChecked: 'Zuletzt geprüft',
    nextAction: 'Nächster Schritt',
    source: 'Quelle des angezeigten Stands',
    openRh: 'Personalressourcen öffnen',
    show: 'Dokumentierten Stand anzeigen',
    hide: 'Dokumentierten Stand ausblenden',
    protectedNotice: 'Einzelheiten dieser Akte sind nicht im Browser eingebettet. Sie müssen aus einer autorisierten Quelle geladen werden.',
    confidentiality: { internal: 'Intern', restricted: 'Eingeschränkt' },
    items: {
      proximityRh: { type: 'Personalsteuerung und Wiederverwendung', title: 'Praxisnahes Personalmanagement', status: 'Verknüpfter Prozess gerahmt · Formalitäten zu klären', summary: 'Akten, Stunden, Lohnvorbereitung, externe Zahlung, Bestätigung und Prüfung bleiben verbunden. Der Pilot ist eine Grundlage, keine personenbezogene Vorlage für Dritte.', next: 'Verantwortungen, minimale Daten und Aufbewahrung je Fall klären; institutionelle Antworten verfolgen, ohne akzeptierte Tests zu wiederholen.', source: 'RH_PROXIMITE_KIT_CANDIDAT.md · V0.5 · 14.10.2026' },
      rhTools: { type: 'Praxisnahe Werkzeuge', title: 'Personalwerkzeuge', status: 'Werkzeuge verfügbar · getrennte Bereiche', summary: 'Lohnvorbereitung, Bestätigungsgenerator, Beschäftigtenbereich und Rücklaufprüfung nutzen bestehende Werkzeuge. Die Mehrprofil-Verwaltung bleibt vom individuellen Blatt getrennt.', next: 'Werkzeuge und Grenzen pflegen; Empfangserklärung, Lohnabrechnung, Zahlung und berechtigte Archivierung unterscheiden.', source: 'RH_PROXIMITE_CAPITALISATION.md · bestehende Werkzeuge und bestätigte Ergebnisse bewahrt' },
      membersWelcome: { type: 'Institutionelle Einführung', title: 'Mitgliedereinführung und Handbuch', status: 'Handbuch V0.4 geliefert · Aneignung zu verfolgen', summary: 'Die vier Institutionssäulen, das globale Programm und der Kompass leiten den gemeinsamen Weg. Funktion, Mandat und Zugriff bleiben getrennt; M3S dient der Institution.', next: 'Verständnis von 2SG, Aufgabenübernahme und Schulungsbedarf begleiten, ohne automatische Rechte oder Unterschriften.', source: '2SG_LIVRET_ACCUEIL_MEMBRES_V0_4_20261012.html · gelieferte Fassung bewahrt' },
      tfx: { type: 'Funktionsübergreifendes Werkzeug', title: 'TFX · Wechselkurse', status: 'Regel dokumentiert · Anbindung ausstehend', summary: 'Der aktuelle Kurs dient als Kennzahl; jede Transaktion behält den tatsächlich angewandten Kurs, sein Datum und seine Quelle.', next: 'Die aktuelle TFX-Quelle anbinden, ohne historische Dienstleisterkurse umzuschreiben.', source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md' },
      legal: { type: 'Geschützte Akte', title: 'LEGAL · eingeschränkter Zugriff', status: 'Geschützte Metadaten', summary: 'Die detaillierte Akte bleibt außerhalb des Client-Bundles.' },
      directors: { type: 'Dokumentensteuerung', title: 'Leitende Dokumente', status: 'Inventar zu konsolidieren', summary: 'Die aktuellen strategischen Quellen sind identifiziert; Nachweise für Freigabe, Unterzeichnung oder Annahme bleiben getrennt.', next: 'Fehlende Metadaten und Nachweise ergänzen, ohne Quellen hochzustufen oder umzuschreiben.', source: 'M3S_JOURNAL_DE_BORD_2026-08-14.md' },
      references: { type: 'Dokumentensteuerung', title: 'Funktionale Referenzdokumente', status: 'Ausrichtung zu planen', summary: 'Die wichtigsten Referenzdokumente bestehen; mehrere sind älter als die neuesten strategischen Dokumente.', next: 'Reihenfolge der Ausrichtung, Verantwortung, Masterversion und Freigabenachweis je Referenz festlegen.', source: 'M3S_PLAN_ALIGNEMENT_REFERENTIEL_FONCTIONNEL_2026-07-05.md · geprüft am 14.08.2026' },
      daily: { type: 'Tägliche Steuerung', title: 'Daily Intelligence Dashboard', status: 'Masterquelle zu stabilisieren', summary: 'Lieferungen bestehen, doch Gedächtnis, Agenda, Journal und Prioritäten sollen aus einem gemeinsamen aktuellen Stand stammen.', next: 'Redaktionelle Komponenten vor jeder Erweiterung an eine einzige Masterquelle anbinden.', source: 'M3S_JOURNAL_DE_BORD_2026-08-10.md' }
    }
  }
};

const ITEMS = [
  { id: 'tfx', checkedOn: '2026-08-10', icon: RefreshCw, confidentiality: 'internal', tone: 'border-cyan-800 bg-cyan-950/20 text-cyan-300' },
  { id: 'legal', checkedOn: null, icon: Scale, confidentiality: 'restricted', tone: 'border-amber-800 bg-amber-950/20 text-amber-300' },
  { id: 'directors', checkedOn: '2026-08-14', icon: FileCheck2, confidentiality: 'internal', tone: 'border-violet-800 bg-violet-950/20 text-violet-300' },
  { id: 'references', checkedOn: '2026-08-14', icon: BookOpenCheck, confidentiality: 'internal', tone: 'border-emerald-800 bg-emerald-950/20 text-emerald-300' },
  { id: 'daily', checkedOn: '2026-08-10', icon: FolderKanban, confidentiality: 'internal', tone: 'border-slate-600 bg-slate-900/35 text-slate-300' },
  { id: 'proximityRh', checkedOn: '2026-10-14', icon: UsersRound, confidentiality: 'internal', tone: 'border-blue-800 bg-blue-950/20 text-blue-300', dossierId: 'GD-008' },
  { id: 'rhTools', checkedOn: '2026-10-14', icon: ClipboardList, confidentiality: 'internal', tone: 'border-cyan-800 bg-cyan-950/20 text-cyan-300', dossierId: 'GD-009' },
  { id: 'membersWelcome', checkedOn: '2026-10-14', icon: BookOpenText, confidentiality: 'internal', tone: 'border-emerald-800 bg-emerald-950/20 text-emerald-300', dossierId: 'GD-010' }
];

export const getAdministrationPortfolioRecords = (language = 'FR', incidents = []) => {
  const t = COPY[language] || COPY.FR;
  const existing = ITEMS.map(item => ({ ...item, ...t.items[item.id] }));
  return [...existing.slice(0, 2), ...incidents, ...existing.slice(2)];
};

const AdministrationPortfolioOverview = ({ language = 'FR' }) => {
  const t = COPY[language] || COPY.FR;
  const { records, notice } = usePortfolioIncidents(language);
  const items = getAdministrationPortfolioRecords(language, records);
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section id="administration-portfolio" className="scroll-mt-28 py-1" aria-labelledby="administration-portfolio-title" tabIndex="-1">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase text-blue-300">{t.eyebrow}</p>
          <h3 id="administration-portfolio-title" className="mt-2 text-xl font-semibold text-slate-100">{t.title}</h3>
          <p className="mt-2 max-w-5xl text-sm leading-6 text-slate-300">{t.intro}</p>
        </div>
        <p className="shrink-0 text-xs font-semibold text-slate-400">{t.asOf} {formatCheckpoint(ADMINISTRATION_PORTFOLIO_AS_OF, language)}</p>
      </div>

      {notice && <p role="status" className="mt-3 text-sm text-slate-300">{notice}</p>}
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-12">
        {items.map((item, index) => {
          const { id, checkedOn, icon: Icon, confidentiality, tone, dossierId } = item;
          const expanded = expandedId === id;
          const isRestricted = id === 'legal';
          const detailId = `portfolio-${id}-details`;

          return (
            <article key={id} className={`flex min-h-64 flex-col rounded-lg border border-slate-700 bg-slate-900/45 p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-blue-500/70 hover:shadow-lg hover:shadow-blue-950/20 ${index < 3 ? 'xl:col-span-4' : 'xl:col-span-3'}`}>
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tone}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="rounded-full border border-slate-600 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-300">{t.confidentiality[confidentiality]}</span>
              </div>
              <p className="mt-4 text-xs font-bold uppercase text-slate-400">{item.type}</p>
              {dossierId && <p className="mt-1 text-xs text-slate-400">{dossierId}</p>}
              <h4 className="mt-1 text-base font-semibold text-slate-100">{item.title}</h4>
              <p className="mt-2 text-sm font-semibold leading-5 text-blue-200">{item.status}</p>
              <p className="mt-3 flex-1 text-sm leading-6 text-slate-300">{item.summary}</p>
              <div className="mt-4 border-t border-slate-700 pt-3">
                {!isRestricted && <p className="text-xs text-slate-400"><span className="font-semibold text-slate-300">{t.lastChecked} :</span> {formatCheckpoint(checkedOn, language)}</p>}
                {isRestricted ? (
                  <p className="rounded-md border border-amber-800/70 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">{t.protectedNotice}</p>
                ) : <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={detailId}
                  onClick={() => setExpandedId(current => current === id ? null : id)}
                  className="mt-3 inline-flex min-h-10 w-full items-center justify-between gap-3 rounded-md border border-slate-600 bg-slate-800 px-3 text-left text-sm font-semibold text-slate-200 transition hover:border-blue-500 hover:bg-slate-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <span>{expanded ? t.hide : t.show}</span>
                  <ChevronDown size={17} className={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>}
              </div>
              {expanded && !isRestricted && (
                <div id={detailId} className="mt-3 space-y-3 rounded-md border border-slate-700 bg-slate-950/45 p-3">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">{t.nextAction}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-200">{item.next}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">{t.source}</p>
                    <p className="mt-1 break-words text-xs leading-5 text-slate-400">{item.source}</p>
                  </div>
                  {dossierId && <a href="/rh?tab=resources" className="inline-flex min-h-10 items-center text-sm font-semibold text-blue-300 underline hover:text-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400">{t.openRh}</a>}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default AdministrationPortfolioOverview;
