import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { useAuth } from './AuthContext';
import api from './api';

const messages = {
  fr: { back: 'Retour au Daily dans M3S', reload: 'Actualiser', loading: 'Ouverture de la dernière édition…',
    empty: 'Aucune édition publiée.', error: 'Lecture indisponible. Vérifiez votre connexion et réessayez.',
    changed: 'La date ou le fichier ne correspond pas à la publication. Actualisez pour vérifier la dernière édition.' },
  de: { back: 'Zurück zum Daily in M3S', reload: 'Aktualisieren', loading: 'Die letzte Ausgabe wird geöffnet…',
    empty: 'Keine Ausgabe veröffentlicht.', error: 'Ausgabe nicht verfügbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    changed: 'Datum oder Datei weichen von der Veröffentlichung ab. Aktualisieren Sie die Ansicht.' },
  en: { back: 'Back to the Daily in M3S', reload: 'Refresh', loading: 'Opening the latest issue…',
    empty: 'No published issue.', error: 'Issue unavailable. Check your connection and try again.',
    changed: 'The date or file does not match the publication. Refresh to check the latest issue.' }
};

export const loadDaily = async (signal, lang) => {
  const { data, success } = await api.getLatestIntelligence({ signal });
  if (!success) throw new Error('Unavailable');
  if (data === null) return { status: 'empty' };
  const date = data.editionDate?.value ?? data.editionDate;
  const instant = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+instant) ||
      instant.toISOString().slice(0, 10) !== date || !/^[a-f\d]{64}$/i.test(data.htmlSha256)) {
    return { status: 'changed' };
  }
  const { blob } = await api.getLatestIntelligenceArtifact('html', { signal });
  if (!/^text\/html(?:;|$)/i.test(blob.type) || !blob.size) return { status: 'changed' };
  const bytes = await blob.arrayBuffer();
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  const sha = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  if (sha !== data.htmlSha256.toLowerCase()) return { status: 'changed' };

  // The V4 standalone file assumes localStorage. The isolated viewer has no storage access.
  // Adapt its two language calls in memory only, after verifying the original bytes.
  const html = new TextDecoder().decode(bytes)
    .replace("localStorage.getItem('2sg_lang')", JSON.stringify(lang))
    .replace("localStorage.setItem('2sg_lang',lang)",
      `parent.postMessage({type:'2sg:daily:language',language:lang},${JSON.stringify(window.location.origin)})`);
  return { status: 'ready', date, html };
};

export default function DailyReader({ lang }) {
  const { language } = useLanguage();
  const { user, token } = useAuth();
  const preferred = (lang || language || 'fr').toLowerCase();
  const initialLocale = ['fr', 'de', 'en'].includes(preferred) ? preferred : 'fr';
  const [locale, setLocale] = useState(initialLocale);
  const frame = React.useRef(null);
  const nextLanguage = React.useRef(initialLocale);
  const t = messages[locale] || messages.fr;
  const [generation, refresh] = React.useReducer(n => n + 1, 0);
  const [issue, setIssue] = useState({ status: 'loading' });
  const account = user?.uid || user?.id || user?.email;
  const demo = !token || token.startsWith('demo_session_');
  useEffect(() => {
    // Keep the switch local to this reader. A language change must not fetch the file again.
    nextLanguage.current = initialLocale;
    setLocale(initialLocale);
    const onLanguage = event => {
      if (!frame.current || event.source !== frame.current.contentWindow || event.origin !== 'null') return;
      if (event.data?.type !== '2sg:daily:language' || !['fr', 'de', 'en'].includes(event.data.language)) return;
      nextLanguage.current = event.data.language;
      setLocale(event.data.language);
    };
    window.addEventListener('message', onLanguage);
    return () => window.removeEventListener('message', onLanguage);
  }, [initialLocale, account, demo]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const hide = () => {
      controller.abort();
      setIssue({ status: 'loading' });
    };
    const restore = event => { if (event.persisted) refresh(); };
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', restore);
    setIssue({ status: 'loading' });
    const timer = setTimeout(() => {
      controller.abort();
      setIssue({ status: 'error' });
    }, 20000);
    const read = async () => {
      try {
        if (demo) throw new Error('Session required');
        const result = await loadDaily(signal, nextLanguage.current);
        if (!signal.aborted) setIssue({ ...result, account });
      } catch {
        if (!signal.aborted) setIssue({ status: 'error' });
      } finally { clearTimeout(timer); }
    };
    read();
    return () => {
      clearTimeout(timer);
      controller.abort();
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', restore);
    };
  }, [account, demo, generation, initialLocale]);

  const ready = !demo && issue.status === 'ready' && account === issue.account;
  const loading = issue.status === 'loading';
  const label = ready && new Date(issue.date + 'T00:00:00Z').toLocaleDateString(
    { fr: 'fr-FR', de: 'de-CH', en: 'en-GB' }[locale], { dateStyle: 'medium', timeZone: 'UTC' });
  return (
    <main className="daily-reader" lang={locale}>
      <nav aria-label="2SG Daily Intelligence Dashboard">
        <Link to="/?view=intelligence" aria-label={t.back}><ArrowLeft size={18} /> M3S</Link>
        <strong>{ready ? <time dateTime={issue.date}>{label}</time> : '2SG Daily'}</strong>
        <button type="button" onClick={refresh} disabled={loading} aria-label={t.reload} title={t.reload}>
          <RefreshCw size={18} /><span>{t.reload}</span>
        </button>
      </nav>
      {ready ? <iframe ref={frame} title="2SG Daily Intelligence Dashboard" referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads"
        srcDoc={issue.html} /> :
        <p role={loading ? 'status' : 'alert'}>{t[issue.status] || t.error}</p>}
    </main>
  );
}
