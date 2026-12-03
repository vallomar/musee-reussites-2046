import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { actions, useStore, type Lang } from '../lib/store';
import { useT } from '../lib/i18n';

export function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ce0d3" />
          <stop offset="1" stopColor="#ffd166" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="none" stroke="url(#lg)" strokeWidth="2.5" strokeDasharray="4 3" />
      <path d="M12 34V22l12-8 12 8v12" fill="none" stroke="#eef1fa" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 34v-9M24 34v-9M31 34v-9" stroke="#eef1fa" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="20" r="2.5" fill="#ffd166" />
    </svg>
  );
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Musée des réussites de l’Humanité 2006-2046`;
  }, [title]);
}

export default function Layout({ children }: { children: ReactNode }) {
  const { settings } = useStore();
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const loc = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    h.classList.toggle('hc', settings.contrast);
    h.classList.toggle('reduce-motion', settings.reduceMotion);
    h.style.setProperty('--scale', String(settings.textScale));
  }, [settings, lang]);

  useEffect(() => {
    setOpen(false);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus();
  }, [loc.pathname]);

  const nav: [string, string][] = [
    ['/', t('navHome')],
    ['/salles', t('navRooms')],
    ['/frise', t('navTimeline')],
    ['/visites', t('navTours')],
    ['/reservations', t('navBookings')],
    ['/a-propos', t('navAbout')],
  ];

  const sizes: Array<[1 | 1.15 | 1.3, string, string]> = [
    [1, 'A', '100 %'],
    [1.15, 'A+', '115 %'],
    [1.3, 'A++', '130 %'],
  ];
  const langs: Array<[Lang, string, string]> = [
    ['fr', 'FR', 'Français'],
    ['en', 'EN', 'English'],
    ['ar', 'ع', 'العربية'],
  ];

  return (
    <>
      <a className="skip" href="#main">{t('skip')}</a>
      <header className="site-header">
        <div className="wrap">
          <div className="header-row">
            <Link to="/" className="brand" aria-label={`${t('museum')}, ${t('navHome')}`}>
              <Logo />
              <span className="brand-name">
                {t('museum')}
                <small>{t('years')}</small>
              </span>
            </Link>
            <button
              className="btn btn-ghost menu-btn"
              aria-expanded={open}
              aria-controls="main-nav"
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden="true">☰</span> Menu
            </button>
            <button
              className="btn btn-ghost menu-btn"
              aria-expanded={a11yOpen}
              aria-controls="a11y-bar"
              onClick={() => setA11yOpen((o) => !o)}
            >
              <span aria-hidden="true">Aa</span> <span className="sr-only">{t('a11yTools')}</span>
            </button>
            <nav id="main-nav" className={`nav ${open ? 'open' : ''}`} aria-label={t('mainNav')}>
              <ul>
                {nav.map(([to, label]) => (
                  <li key={to}>
                    <NavLink to={to} end={to === '/'}>{label}</NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div id="a11y-bar" className={`a11y-bar ${a11yOpen ? 'open' : ''}`} role="group" aria-label={t('a11yTools')}>
            <fieldset>
              <legend>{t('textSize')}</legend>
              {sizes.map(([v, l, aria]) => (
                <button key={l} className="chip" aria-pressed={settings.textScale === v} aria-label={`${t('textSize')} ${aria}`} onClick={() => actions.setSettings({ textScale: v })}>
                  {l}
                </button>
              ))}
            </fieldset>
            <button className="chip" aria-pressed={settings.contrast} onClick={() => actions.setSettings({ contrast: !settings.contrast })}>
              <span aria-hidden="true">◐</span> {t('contrast')}
            </button>
            <button className="chip" aria-pressed={settings.reduceMotion} onClick={() => actions.setSettings({ reduceMotion: !settings.reduceMotion })}>
              <span aria-hidden="true">⏸</span> {t('motion')}
            </button>
            <fieldset>
              <legend>{t('language')}</legend>
              {langs.map(([v, l, name]) => (
                <button key={v} className="chip" lang={v} aria-pressed={lang === v} aria-label={name} onClick={() => actions.setSettings({ lang: v })}>
                  {l}
                </button>
              ))}
            </fieldset>
            {t('contentInFrench') && <span>{t('contentInFrench')}</span>}
          </div>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        <div className="wrap" lang={lang === 'fr' ? undefined : 'fr'} dir={lang === 'ar' ? 'ltr' : undefined}>{children}</div>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <p>
            <strong>{t('museum')}</strong> · {t('footerFiction')}
          </p>
          <p>{t('footerTeam')}</p>
          <p>
            <Link to="/reservations/S-2030-SAM-14/verifier">Data Detective : vérifier un résultat</Link> ·{' '}
            <Link to="/a-propos">{t('navAbout')}</Link> ·{' '}
            <a href="https://github.com/vallomar/musee-reussites-2046">Code source (GitHub)</a>
          </p>
        </div>
      </footer>
    </>
  );
}
