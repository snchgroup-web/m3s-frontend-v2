import React from 'react';
import { Link } from 'react-router-dom';
import { canonicalTermId } from './centralGlossaryRegistry';
import { ADMINISTRATION_GLOSSARY_COPY, ADMINISTRATION_GLOSSARY_GROUPS } from './AdministrationGlossary';
import { DASHBOARD_GLOSSARY_COPY, DASHBOARD_GLOSSARY_GROUPS } from './DashboardGlossary';
import { FINANCE_GLOSSARY_COPY, FINANCE_GLOSSARY_GROUPS } from './FinanceGlossary';
import { RH_GLOSSARY_COPY, RH_GLOSSARY_GROUPS } from './RHGlossary';
import { IT_SUPPORT_GLOSSARY_COPY, IT_SUPPORT_GLOSSARY_GROUPS } from './ITSupportGlossary';
import { PRODUCTION_GLOSSARY_COPY, PRODUCTION_GLOSSARY_GROUPS } from './ProductionGlossary';
import { STOCK_ASSETS_GLOSSARY_COPY, STOCK_ASSETS_GLOSSARY_GROUPS } from './StockAssetsGlossary';
import { CRM_GLOSSARY_COPY, CRM_GLOSSARY_GROUPS } from './CRMGlossary';

const functionGlossaries = [
  { groups: ADMINISTRATION_GLOSSARY_GROUPS, copy: ADMINISTRATION_GLOSSARY_COPY, href: '/administration?tab=glossary' },
  { groups: DASHBOARD_GLOSSARY_GROUPS, copy: DASHBOARD_GLOSSARY_COPY, href: '/?view=glossary' },
  { groups: FINANCE_GLOSSARY_GROUPS, copy: FINANCE_GLOSSARY_COPY, href: '/finance?tab=glossary' },
  { groups: RH_GLOSSARY_GROUPS, copy: RH_GLOSSARY_COPY, href: '/rh?tab=glossary' },
  { groups: IT_SUPPORT_GLOSSARY_GROUPS, copy: IT_SUPPORT_GLOSSARY_COPY, href: '/ged?tab=glossary' },
  { groups: PRODUCTION_GLOSSARY_GROUPS, copy: PRODUCTION_GLOSSARY_COPY, href: '/production?tab=glossary' },
  { groups: STOCK_ASSETS_GLOSSARY_GROUPS, copy: STOCK_ASSETS_GLOSSARY_COPY, href: '/actifs?tab=glossary' },
  { groups: CRM_GLOSSARY_GROUPS, copy: CRM_GLOSSARY_COPY, href: '/crm?tab=glossary' },
];

const extraLabels = {
  FR: { question: 'Question', check: 'Contrôle', decision: 'Décision' },
  DE: { question: 'Frage', check: 'Prüfung', decision: 'Entscheidung' },
  EN: { question: 'Question', check: 'Check', decision: 'Decision' },
};
const fieldOrder = ['domain', 'subdomain', 'question', 'context', 'example', 'check', 'decision', 'aliases', 'related', 'avoid', 'locations', 'functions', 'modules', 'roles'];

export default function CentralGlossaryDetails({ entry, language, labels, registryAvailable, entries, path }) {
  const details = entry.documentDetails || {};
  const contexts = functionGlossaries.flatMap(({ groups, copy, href }) =>
    groups.filter(group => group.termIds.some(id => canonicalTermId(id) === entry.id))
      .map(group => ({ domain: group.labels[language], title: copy[language].title, href })));
  const localDomains = [...new Set(contexts.map(row => row.domain))].join(' · ');
  const financeDomain = { FR: 'Finances', DE: 'Finanzen', EN: 'Finance' };
  const fields = { ...details, ...entry.usage };
  const extras = extraLabels[language] || extraLabels.FR;
  fields.domain = fields.domain || (entry.usage ? financeDomain[language] : localDomains);
  if (entry.usage && !fields.subdomain) fields.subdomain = localDomains;
  const related = (entry.relatedIds || []).map(id => entries.find(row => row.id === id)).filter(Boolean);
  if (related.length) {
    fields.related = <ul>{related.map(row => <li key={row.id}>
      <Link to={path(row.id)} className="inline-flex min-h-11 items-center underline">{row.relatedLabel || row.term}</Link>
    </li>)}</ul>;
  }
  const isFrench = key => details[key] && !entry.usage?.[key] && !(key === 'related' && related.length);
  const missing = fieldOrder.filter(key => !extras[key] && !fields[key]);
  return <section className="mt-5 min-w-0 break-words">
    <h4 className="font-bold">{labels.fields}</h4>
    <dl className="mt-3 grid gap-3 text-sm">
      {fieldOrder.filter(key => fields[key]).map(key => <div key={key}>
        <dt className="font-semibold">{extras[key] || labels[key]}{language !== 'FR' && isFrench(key) && ' (FR)'}</dt>
        <dd lang={isFrench(key) ? 'fr' : language.toLowerCase()}>{fields[key]}</dd>
      </div>)}
      {contexts.length > 0 && <div>
        <dt className="font-semibold">{labels.usedIn}</dt>
        <dd><ul>{contexts.map(({ domain, title, href }) =>
          <li key={href + domain}><Link to={href} className="underline">{title}</Link>{' · '}{domain}</li>)}</ul></dd>
      </div>}
      {entry.documentUrl && <div>
        <dt className="font-semibold">{labels.reference}</dt>
        <dd><a href={entry.documentUrl} className="inline-flex min-h-11 items-center underline">DOC_000178</a></dd>
      </div>}
    </dl>
    {registryAvailable && missing.length > 0 && <details className="mt-4 text-sm">
      <summary className="cursor-pointer py-2 font-semibold">{labels.missing} ({missing.length})</summary>
      <p className="mt-1">{missing.map(key => labels[key]).join(' · ')}</p>
    </details>}
  </section>;
}
