import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Accessibility, Bot, Menu, MessageCircleQuestion, Moon, Sun, SunMoon, X } from 'lucide-react';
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
      <path d="M12 34V22l12-8 12 8v12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 34v-9M24 34v-9M31 34v-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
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
    h.classList.toggle('theme-light', settings.theme === 'light');
    h.classList.toggle('theme-dark', settings.theme === 'dark');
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
    ['/assistant', t('navGuide')],
    ['/mcp', t('navAi')],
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
            <Link to="/" className="brand">
              <Logo />
              <span className="brand-name">
                {t('museum')}
                <small>{t('years')}</small>
              </span>
            </Link>
            <nav id="main-nav" className={`nav ${open ? 'open' : ''}`} aria-label={t('mainNav')}>
              <ul>
                {nav.map(([to, label]) => (
                  <li key={to}>
                    <NavLink to={to} end={to === '/'} className={to === '/mcp' ? 'nav-ai' : undefined}>
                      {to === '/mcp' && <Bot size={16} aria-hidden="true" />}
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="header-tools">
              <button
                className="icon-btn theme-btn"
                aria-label={`Thème : ${settings.theme === 'auto' ? 'automatique' : settings.theme === 'light' ? 'clair' : 'sombre'} (changer)`}
                title="Thème clair / sombre"
                onClick={() => actions.setSettings({ theme: settings.theme === 'auto' ? 'light' : settings.theme === 'light' ? 'dark' : 'auto' })}
              >
                {settings.theme === 'auto' ? <SunMoon size={18} aria-hidden="true" /> : settings.theme === 'light' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
              <button className="icon-btn" aria-expanded={a11yOpen} aria-controls="a11y-bar" title={t('a11yTools')} onClick={() => setA11yOpen((o) => !o)}>
                <Accessibility size={18} aria-hidden="true" /> <span className="sr-only">{t('a11yTools')}</span>
              </button>
              <button className="icon-btn menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />} <span className="sr-only">Menu</span>
              </button>
            </div>
          </div>
          <div id="a11y-bar" className={`a11y-bar ${a11yOpen ? 'open' : ''}`} role="group" aria-label={t('a11yTools')}>
            <fieldset>
              <legend>{t('textSize')}</legend>
              {sizes.map(([v, l, aria]) => (
                <button key={l} className="chip" aria-pressed={settings.textScale === v} aria-label={`${l} (${t('textSize')} ${aria})`} onClick={() => actions.setSettings({ textScale: v })}>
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
              <legend>Thème</legend>
              {([['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']] as const).map(([v, l]) => (
                <button key={v} className="chip" aria-pressed={settings.theme === v} onClick={() => actions.setSettings({ theme: v })}>{l}</button>
              ))}
            </fieldset>
            <fieldset>
              <legend>{t('language')}</legend>
              {langs.map(([v, l, name]) => (
                <button key={v} className="chip" lang={v} aria-pressed={lang === v} aria-label={`${l} ${name}`} onClick={() => actions.setSettings({ lang: v })}>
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
      {!['/assistant', '/mcp', '/ia'].includes(loc.pathname) && (
        <Link to="/assistant" className="ask-guide-fab" aria-label={t('askGuide')}>
          <MessageCircleQuestion size={20} aria-hidden="true" />
          <span className="fab-label">{t('askGuide')}</span>
        </Link>
      )}
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <p><strong>{t('museum')}</strong></p>
            <p>{t('footerFiction')}</p>
            <p>{t('footerTeam')}</p>
          </div>
          <nav aria-labelledby="f-visit">
            <h2 id="f-visit">Visiter</h2>
            <ul>
              <li><Link to="/salles">{t('navRooms')}</Link></li>
              <li><Link to="/frise">{t('navTimeline')}</Link></li>
              <li><Link to="/visites">{t('navTours')}</Link></li>
              <li><Link to="/a-propos">{t('navAbout')}</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-jury">
            <h2 id="f-jury">Pour le jury</h2>
            <ul>
              <li><Link to="/mcp">Concierge IA (serveur MCP)</Link></li>
              <li><Link to="/assistant">Guide hors ligne (Frugal AI)</Link></li>
              <li><Link to="/reservations/S-2030-SAM-14/verifier">Data Detective : vérifier un résultat</Link></li>
              <li><a href="https://github.com/vallomar/musee-reussites-2046">Code source (GitHub)</a></li>
            </ul>
          </nav>
        </div>
      </footer>
    </>
  );
}
