import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Gauge, Mic, MicOff, Send, ShieldCheck, Trash2, Volume2, VolumeX, Wifi, WifiOff, CloudOff, CheckCircle2 } from 'lucide-react';
import { createEngine, answerToText, type Answer, type Engine } from '../assistant/engine';
import type { GuideLang, KbIndex } from '../assistant/types';
import { UI } from '../assistant/ui-strings';
import { usePageTitle } from '../components/Layout';
import { useT } from '../lib/i18n';
import { refreshOfflineStatus, useOffline } from '../lib/offline';
import { pauseSync } from '../lib/store';

/* ───────── chargement unique de la base locale (mise en cache par le service worker) ───────── */
let kbPromise: Promise<{ engine: Engine; bytes: number; docs: number; loadMs: number; indexMs: number }> | null = null;
function loadKb() {
  kbPromise ??= (async () => {
    const t0 = performance.now();
    const res = await fetch('/kb/index.json');
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    const t1 = performance.now();
    const kb = JSON.parse(text) as KbIndex;
    const engine = createEngine(kb);
    const t2 = performance.now();
    return { engine, bytes: text.length, docs: kb.docs.length, loadMs: t2 - t0, indexMs: t2 - t1 };
  })();
  kbPromise.catch(() => (kbPromise = null));
  return kbPromise;
}

interface Turn {
  id: number;
  q: string;
  a: Answer;
}

type SR = { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start(): void; stop(): void };
const speechLang: Record<GuideLang, string> = { fr: 'fr-FR', en: 'en-US', ar: 'ar-SA' };

function networkBytes(): number {
  try {
    const nav = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    return [...nav, ...res].reduce((s, e) => s + (e.transferSize || 0), 0);
  } catch {
    return 0;
  }
}

const fmtKb = (b: number) => `${(b / 1024).toFixed(1)} Ko`;

export default function Assistant() {
  const { lang: siteLang } = useT();
  const ui = UI[siteLang];
  usePageTitle(ui.title);
  const { online, offlineReady, precacheBytes } = useOffline();
  const [engine, setEngine] = useState<Engine | null>(null);
  const [kbInfo, setKbInfo] = useState<{ bytes: number; docs: number } | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [answerLang, setAnswerLang] = useState<GuideLang | 'auto'>('auto');
  const [simple, setSimple] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [live, setLive] = useState('');
  const [times, setTimes] = useState<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recRef = useRef<SR | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  const SRCtor = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  }, []);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const memory = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;

  useEffect(() => {
    refreshOfflineStatus();
    pauseSync(true);
    let alive = true;
    loadKb()
      .then((r) => {
        if (!alive) return;
        setEngine(r.engine);
        setKbInfo({ bytes: r.bytes, docs: r.docs });
        // point d'accès pour les mesures automatisées (scripts/measure.mjs) : calcul local uniquement
        (window as unknown as { __guide?: unknown }).__guide = {
          version: r.engine.version,
          loadMs: r.loadMs,
          indexMs: r.indexMs,
          ask: (question: string, o?: Parameters<Engine['ask']>[1]) => r.engine.ask(question, { online: navigator.onLine, uiLang: siteLang, ...o }),
        };
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
      pauseSync(false);
      if (canSpeak) window.speechSynthesis.cancel();
      recRef.current?.stop();
    };
  }, [canSpeak, siteLang]);

  useEffect(() => {
    if (turns.length) endRef.current?.scrollIntoView({ block: 'nearest', behavior: document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [turns.length]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || !engine) return;
    const a = engine.ask(text, { lang: answerLang, simple, online, uiLang: siteLang });
    setTurns((t) => [...t.slice(-19), { id: ++idRef.current, q: text, a }]);
    setTimes((t) => [...t.slice(-49), a.ms]);
    setLive(`${ui.guide} (${ui.confidence[a.confidence]}) : ${answerToText(a)}`);
    setQ('');
    inputRef.current?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(q);
  };

  const toggleMic = () => {
    if (!SRCtor) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    try {
      const rec = new SRCtor();
      rec.lang = speechLang[answerLang === 'auto' ? siteLang : answerLang];
      rec.interimResults = false;
      rec.onresult = (e) => {
        const said = e.results[0]?.[0]?.transcript ?? '';
        setQ(said);
        if (said) ask(said);
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const speak = (t: Turn) => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking === t.id) {
      setSpeaking(null);
      return;
    }
    const u = new SpeechSynthesisUtterance(answerToText(t.a));
    u.lang = speechLang[t.a.lang];
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    setSpeaking(t.id);
    synth.speak(u);
  };

  const median = useMemo(() => {
    if (!times.length) return 0;
    const s = [...times].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  }, [times]);

  const dir = siteLang === 'ar' ? 'rtl' : 'ltr';
  const swSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD;

  return (
    <div className="guide" lang={siteLang} dir={dir}>
      <p className="kicker">{ui.kicker}</p>
      <h1>{ui.title}</h1>
      <p className="lead">{ui.lead}</p>

      <div className="guide-status" role="group" aria-label="État">
        <span className={`pill ${online ? 'pill-ok' : 'pill-warn'}`} data-testid="net-badge">
          {online ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />} {online ? ui.online : ui.offline}
        </span>
        <span className={`pill ${offlineReady ? 'pill-ok' : 'pill-warn'}`} data-testid="offline-badge">
          {offlineReady ? <CheckCircle2 size={14} aria-hidden="true" /> : <CloudOff size={14} aria-hidden="true" />}{' '}
          {offlineReady ? ui.ready : swSupported ? ui.notReady : ui.devNoSw}
        </span>
        <span className="guide-privacy">
          <ShieldCheck size={16} aria-hidden="true" /> {ui.privacy}
        </span>
      </div>

      <section className="guide-box" aria-labelledby="guide-q-label">
        <form onSubmit={submit} className="guide-form">
          <label id="guide-q-label" htmlFor="guide-q">{ui.label}</label>
          <div className="guide-input-row">
            <textarea
              id="guide-q"
              ref={inputRef}
              rows={2}
              value={q}
              dir="auto"
              placeholder={ui.placeholder}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  ask(q);
                }
              }}
              disabled={!engine}
              maxLength={300}
            />
            <div className="guide-actions">
              {SRCtor && (
                <button type="button" className="icon-btn guide-icon" onClick={toggleMic} aria-pressed={listening} title={listening ? ui.micStop : ui.mic} disabled={!engine}>
                  {listening ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
                  <span className="sr-only">{listening ? ui.micStop : ui.mic}</span>
                </button>
              )}
              <button type="submit" className="btn btn-primary" disabled={!engine || !q.trim()}>
                <Send size={18} aria-hidden="true" /> {ui.ask}
              </button>
            </div>
          </div>
          {listening && <p className="muted" role="status">{ui.listening}</p>}
        </form>

        <div className="guide-options">
          <fieldset>
            <legend>{ui.answerLang}</legend>
            {(['auto', 'fr', 'en', 'ar'] as const).map((l) => (
              <button key={l} type="button" className="chip" aria-pressed={answerLang === l} onClick={() => setAnswerLang(l)} lang={l === 'auto' ? undefined : l}>
                {l === 'auto' ? ui.auto : l === 'fr' ? 'FR' : l === 'en' ? 'EN' : 'عربي'}
              </button>
            ))}
          </fieldset>
          <button type="button" className="chip" aria-pressed={simple} onClick={() => setSimple((s) => !s)}>
            {ui.simple}
          </button>
          {turns.length > 0 && (
            <button type="button" className="chip" onClick={() => { setTurns([]); setLive(''); if (canSpeak) window.speechSynthesis.cancel(); }}>
              <Trash2 size={14} aria-hidden="true" /> {ui.clear}
            </button>
          )}
        </div>

        {!engine && !error && <p className="muted" aria-busy="true">{ui.loading}</p>}
        {error && <p className="notice" role="alert">{ui.loadError}</p>}

        {engine && turns.length === 0 && (
          <div className="guide-examples">
            <p className="muted">{ui.examples}</p>
            <ul>
              {ui.ex.map((x) => (
                <li key={x}>
                  <button type="button" className="chip" dir="auto" onClick={() => ask(x)}>{x}</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ol className="guide-chat" aria-label={ui.title}>
          {turns.map((t) => (
            <li key={t.id}>
              <p className="guide-q" dir="auto"><span className="sr-only">{ui.you} : </span>{t.q}</p>
              <article className={`guide-a conf-${t.a.confidence}`} lang={t.a.lang} dir={t.a.lang === 'ar' ? 'rtl' : 'ltr'} data-testid="answer" data-lang={t.a.lang} data-confidence={t.a.confidence}>
                <header className="guide-a-head">
                  <span className={`pill ${t.a.confidence === 'high' ? 'pill-ok' : t.a.confidence === 'medium' ? 'pill-warn' : 'pill-danger'}`}>
                    <span className={`conf-dots c-${t.a.confidence}`} aria-hidden="true"><i /><i /><i /></span>
                    {UI[t.a.lang].confidence[t.a.confidence]}
                  </span>
                  {canSpeak && (
                    <button type="button" className="icon-btn guide-icon" onClick={() => speak(t)} aria-pressed={speaking === t.id} title={speaking === t.id ? UI[t.a.lang].stop : UI[t.a.lang].speak}>
                      {speaking === t.id ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
                      <span className="sr-only">{speaking === t.id ? UI[t.a.lang].stop : UI[t.a.lang].speak}</span>
                    </button>
                  )}
                </header>
                <p className="guide-intro">{t.a.intro}</p>
                {t.a.items.length > 0 && (
                  <ul className="guide-items">
                    {t.a.items.map((it) => (
                      <li key={it.url + it.title}>
                        <Link to={it.url}>{it.title}</Link>
                        {it.detail && <span className="guide-detail">{it.detail}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {t.a.notes.map((n) => (
                  <p key={n} className={t.a.intent === 'booking' ? 'guide-note warn' : 'guide-note'} dir="auto">{n}</p>
                ))}
                {t.a.hassaniya && <p className="guide-note">{UI[t.a.lang].hassaniya}</p>}
                {t.a.sources.length > 0 && (
                  <footer className="guide-sources">
                    <span>{UI[t.a.lang].sources} :</span>
                    <ul>
                      {t.a.sources.map((s) => (
                        <li key={s.id}>
                          <Link to={s.url} className="source-link" data-source={s.id}>{s.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </footer>
                )}
              </article>
            </li>
          ))}
        </ol>
        <div ref={endRef} />
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{live}</div>
      </section>

      <p className="muted guide-small">{ui.voiceNote}</p>

      <details className="guide-metrics" id="mesures">
        <summary><Gauge size={16} aria-hidden="true" /> {ui.metrics}</summary>
        <dl>
          <div><dt>{ui.mKb}</dt><dd>{kbInfo ? `${fmtKb(kbInfo.bytes)} · ${kbInfo.docs} ${ui.mDocs}` : '…'}</dd></div>
          <div><dt>{ui.mLast}</dt><dd>{times.length ? `${times[times.length - 1].toFixed(1)} ms` : '…'}</dd></div>
          <div><dt>{ui.mMedian}</dt><dd>{times.length ? `${median.toFixed(1)} ms (${times.length})` : '…'}</dd></div>
          <div><dt>{ui.mMem}</dt><dd>{memory ? `${(memory.usedJSHeapSize / 1048576).toFixed(1)} Mo` : ui.mNa}</dd></div>
          <div><dt>{ui.mNet}</dt><dd>{fmtKb(networkBytes())}</dd></div>
          <div><dt>{ui.mPre}</dt><dd>{precacheBytes ? fmtKb(precacheBytes) : '…'}</dd></div>
        </dl>
        <p className="muted guide-small">{ui.mNote}</p>
      </details>
    </div>
  );
}
