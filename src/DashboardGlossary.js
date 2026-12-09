import React from 'react';
import FunctionGlossary from './FunctionGlossary';
import { ADMINISTRATION_GLOSSARY_COPY } from './AdministrationGlossary';
import { DASHBOARD_TERMS } from './dashboardGlossaryTerms';

export const DASHBOARD_GLOSSARY_GROUPS = [
  { id: 'steering', labels: { FR: 'Pilotage', DE: 'Steuerung', EN: 'Steering' }, termIds: ['UX-TABLEAU-DE-BORD', 'PILOTAGE-KPI', 'DB-CARTE-FONCTIONS'] },
  { id: 'sources', labels: { FR: 'Sources et disponibilité', DE: 'Quellen und Verfügbarkeit', EN: 'Sources and availability' }, termIds: ['DOC-SOURCE-MAITRESSE', 'DB-FRAICHEUR', 'DB-INDISPONIBLE'] },
];
const titles = { FR: 'Glossaire du Tableau de bord', DE: 'Glossar des Dashboards', EN: 'Dashboard Glossary' };
const intros = { FR: 'Retrouvez les termes de pilotage et leur fiche centrale. Le dictionnaire des indicateurs figure sous le glossaire.', DE: 'Hier finden Sie die Steuerungsbegriffe und ihre zentralen Einträge. Das Kennzahlenverzeichnis folgt unter dem Glossar.', EN: 'Find steering terms and their central entries here. The indicator dictionary follows the glossary.' };
export const DASHBOARD_GLOSSARY_COPY = Object.fromEntries(Object.keys(titles).map(lang => [lang, {
  ...ADMINISTRATION_GLOSSARY_COPY[lang], title: titles[lang], intro: intros[lang],
}]));

export default function DashboardGlossary({ language, openLabel }) {
  return <FunctionGlossary language={language} groups={DASHBOARD_GLOSSARY_GROUPS} copy={DASHBOARD_GLOSSARY_COPY}
    glossaryId="dashboard-glossary" centralReturnTo="dashboard-glossary" localTerms={DASHBOARD_TERMS}
    headerAction={<a className="mt-3 inline-flex min-h-11 items-center rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
      href="/ged?tab=knowledge&register=central&returnTo=dashboard-glossary">{openLabel}</a>} />;
}
