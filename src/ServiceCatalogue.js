import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getOfferTaxonomy } from './offerTaxonomy';

// Stable navigation keys for the private catalogue. Never use them as order or sale IDs.
const services = [
  {
    key: 'formation-ia', code: 'FORMATION_DIGITALE',
    FR: {
      title: 'Répondre à un client avec l’IA',
      qualify: 'Quelle demande revient souvent ? Identifier les participants et la TPE ou le groupement qui financerait l’atelier.',
      scope: 'Une à trois personnes, 60 min sur téléphone et 15 min de suivi après une semaine.',
      delivery: 'Remettre une réponse relue, une consigne réutilisable et trois questions de contrôle.',
      check: 'Sur un retour fictif, relever le temps de relecture et les corrections. Vérifier que la réponse propose une suite sans promettre de remboursement.'
    },
    DE: {
      title: 'Kundenanfragen mit KI beantworten',
      qualify: 'Welche Anfrage wiederholt sich? Teilnehmende und den finanzierenden Kleinbetrieb oder Verband bestimmen.',
      scope: 'Ein bis drei Personen, 60 Min. am Smartphone und 15 Min. Nachbesprechung nach einer Woche.',
      delivery: 'Eine geprüfte Antwort, einen wiederverwendbaren KI-Auftrag und drei Prüffragen übergeben.',
      check: 'Bei einer fiktiven Rücksendung die Prüfzeit und Korrekturen festhalten. Die Antwort nennt den nächsten Schritt, ohne eine Rückzahlung zu versprechen.'
    },
    EN: {
      title: 'Reply to a customer with AI',
      qualify: 'Which request comes up often? Identify the participants and the small business or group that would fund the workshop.',
      scope: 'One to three people, 60 minutes on a smartphone and a 15-minute follow-up after one week.',
      delivery: 'Provide a reviewed reply, a reusable prompt and three questions to check the response.',
      check: 'Use a fictional return to record review time and corrections. The reply should give a next step without promising a refund.'
    }
  },
  {
    key: 'dossier-client', code: 'ACCOMPAGNEMENT_DIGITAL',
    FR: {
      title: 'Du reçu au dossier client',
      qualify: 'Quel paiement un collègue a-t-il du mal à retrouver ? Préciser le circuit, les deux rôles et la PME qui finance l’accompagnement.',
      scope: 'Un circuit de paiement au Sénégal, deux personnes, 90 min et 15 min de suivi après une semaine.',
      delivery: 'Préparer un relevé et une trame vierge reliant commande, référence du versement, justificatif, écart et responsable.',
      check: 'Sur le cas fictif A et B, le collègue retrouve seul la pièce 02, écarte le doublon et explique l’écart avant toute relance.'
    },
    DE: {
      title: 'Vom Beleg zum Kundendossier',
      qualify: 'Welche Zahlung ist für eine zweite Person schwer zu finden? Ablauf, beide Rollen und das finanzierende KMU klären.',
      scope: 'Ein Zahlungsablauf im Senegal, zwei Personen, 90 Min. und 15 Min. Nachbesprechung nach einer Woche.',
      delivery: 'Eine Abrechnung und eine leere Vorlage mit Auftrag, Zahlungsreferenz, Beleg, Differenz und Zuständigkeit vorbereiten.',
      check: 'Im fiktiven Fall A und B findet die zweite Person Beleg 02 selbstständig, zählt die Zahlung nur einmal und erklärt die Differenz vor einer Mahnung.'
    },
    EN: {
      title: 'From receipt to customer file',
      qualify: 'Which payment is hard for a colleague to find? Clarify the workflow, both roles and the business that would pay for the support.',
      scope: 'One payment workflow in Senegal, two people, 90 minutes and a 15-minute follow-up after one week.',
      delivery: 'Prepare a statement and a blank template linking the order, payment reference, receipt, discrepancy and owner.',
      check: 'In the fictional A and B exercise, a colleague finds receipt 02 unaided, counts the payment once and explains the gap before any reminder.'
    }
  },
  {
    key: 'veille-mesure', code: 'VEILLE',
    FR: {
      title: 'Veille sur mesure pour décider',
      qualify: 'Quelle décision faut-il prendre, pour quand et par qui ? Identifier le financeur et cadrer une première note avant tout abonnement.',
      scope: 'Une question pour une PME, une association ou une coopérative. Cadrage initial puis quatre notes par mois à tester.',
      delivery: 'Préparer une note avec les sources datées, les effets possibles, la décision attendue, le responsable et l’échéance. Exclure les données internes.',
      check: 'Consigner la décision et la durée de vérification. Le Daily reste interne. Une offre externe nécessite une validation distincte.'
    },
    DE: {
      title: 'Gezielte Marktbeobachtung für Entscheidungen',
      qualify: 'Wer muss bis wann was entscheiden? Finanzierung und Inhalt einer ersten Notiz vor einem Abonnement klären.',
      scope: 'Eine Frage für ein KMU, einen Verein oder eine Genossenschaft. Zunächst den Rahmen klären, dann vier Berichte pro Monat erproben.',
      delivery: 'Einen Bericht mit datierten Quellen, möglichen Folgen, Entscheidungsbedarf, Zuständigkeit und Frist erstellen. Interne Daten weglassen.',
      check: 'Entscheid und Prüfzeit dokumentieren. Das Daily bleibt intern. Ein externes Angebot erfordert eine eigene Freigabe.'
    },
    EN: {
      title: 'Tailored intelligence for decisions',
      qualify: 'Who needs to decide what, and by when? Identify the sponsor and scope one brief before discussing a subscription.',
      scope: 'One question for a business, association or cooperative. Initial scoping, then a proposed trial of four briefs a month.',
      delivery: 'Draft a brief with dated sources, possible impact, the decision required, its owner and the deadline. Exclude internal information.',
      check: 'Record the decision and verification time. The Daily stays internal. An external offer requires separate approval.'
    }
  }
];

const labels = {
  FR: {
    title: 'Prestations à tester', status: 'Catalogue 2SG · Préparation interne. Aucun prix ni engagement validé.',
    scope: 'Format prévu', qualify: 'Besoin à qualifier', delivery: 'Livrable à préparer', check: 'Contrôle attendu',
    production: 'Préparer dans Production', crm: 'Qualifier dans Commercial & CRM',
    internal: 'Usage interne', unknown: 'Référence à vérifier', missing: 'Cette référence est inconnue. Choisissez une prestation.'
  },
  DE: {
    title: 'Dienstleistungen im Test', status: '2SG-Katalog · Interne Vorbereitung. Keine Preise oder Zusagen freigegeben.',
    scope: 'Geplanter Rahmen', qualify: 'Bedarf klären', delivery: 'Ergebnis vorbereiten', check: 'Prüfung',
    production: 'In Produktion vorbereiten', crm: 'In Vertrieb & CRM klären',
    internal: 'Interne Nutzung', unknown: 'Referenz prüfen', missing: 'Unbekannte Referenz. Bitte eine Dienstleistung wählen.'
  },
  EN: {
    title: 'Services to test', status: '2SG catalogue · Internal planning. No prices or commitments approved.',
    scope: 'Proposed scope', qualify: 'Need to qualify', delivery: 'What to prepare', check: 'How to verify',
    production: 'Prepare in Production', crm: 'Qualify in Commercial & CRM',
    internal: 'Internal use', unknown: 'Check reference', missing: 'Unknown reference. Choose a service.'
  }
};

const paths = { crm: '/crm?tab=prospects', production: '/production?tab=services' };

// Only reconstruct known internal destinations. Never replay an arbitrary URL at login.
export function catalogueLoginPath(area, params) {
  const service = services.find(item => item.key === params.get('prestation'));
  const base = paths[area];
  if (!service || !base || base !== '/' + area + '?tab=' + params.get('tab')) return '/login';
  return '/login?next=' + encodeURIComponent(base + '&prestation=' + service.key);
}

export default function ServiceCatalogue({ language, area }) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const key = new URLSearchParams(search).get('prestation');
  const active = services.find(service => service.key === key);
  const t = labels[language] || labels.FR;
  const fields = area === 'crm' ? ['qualify', 'scope'] : ['delivery', 'check'];
  const target = area === 'crm' ? 'production' : 'crm';
  const taxonomy = active && getOfferTaxonomy(active.code);
  const entry = active && (active[language] || active.FR);
  const select = service => {
    const params = new URLSearchParams(search);
    if (key === service.key) params.delete('prestation');
    else params.set('prestation', service.key);
    navigate({ search: '?' + params.toString() }, { replace: true });
  };
  return (
    <section className="mb-5 min-w-0 border-b border-slate-700 pb-4" aria-labelledby="service-catalogue-title">
      <h2 id="service-catalogue-title" className="text-lg font-semibold text-white">{t.title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-300">{t.status}</p>
      <div className="mt-3 grid gap-2 lg:grid-cols-3">
        {services.map(service => (
          <button key={service.key} type="button" aria-expanded={service === active} aria-controls="service-catalogue-detail"
            className="m3s-secondary-button flex min-h-11 min-w-0 items-center justify-between gap-2 whitespace-normal px-3 py-2 text-left text-sm"
            onClick={() => select(service)}>
            {(service[language] || service.FR).title}
            <ChevronDown size={16} className={service === active ? 'shrink-0 rotate-180' : 'shrink-0'} aria-hidden="true" />
          </button>
        ))}
      </div>
      {key && !active && <p role="status" className="mt-2 text-sm text-amber-200">{t.missing}</p>}
      <div id="service-catalogue-detail" hidden={!entry}>
        {entry && <>
          <dl className="mt-4 grid gap-3 text-sm leading-6 md:grid-cols-2">
            {fields.map(field => <div key={field}>
              <dt className="font-semibold text-white">{t[field]}</dt>
              <dd className="text-slate-300">{entry[field]}</dd>
            </div>)}
          </dl>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="break-all text-xs text-slate-300">
              {taxonomy ? taxonomy.type_offre : t.unknown}
              {taxonomy?.famille_offre === 'USAGE_INTERNE' && ' · ' + t.internal}
            </span>
            <button type="button" className="m3s-secondary-button inline-flex min-h-11 items-center gap-2 whitespace-normal px-3 py-2 text-sm"
              onClick={() => navigate(paths[target] + '&prestation=' + active.key)}>
              {t[target]}<ArrowRight aria-hidden="true" size={16} />
            </button>
          </div>
        </>}
      </div>
    </section>
  );
}
