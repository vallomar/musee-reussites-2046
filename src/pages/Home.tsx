import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { rooms } from '../data/rooms';
import { exhibits } from '../data/exhibits';
import { tours } from '../data/tours';
import { useT } from '../lib/i18n';
import { usePageTitle } from '../components/Layout';
import ExhibitCard from '../components/ExhibitCard';
import { ArrowRight, Bot, Search } from 'lucide-react';

function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 400 400" role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">Illustration : une Terre entourée d’orbites où gravitent les symboles des salles du musée</title>
      <defs>
        <radialGradient id="earth" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#7ce0d3" />
          <stop offset=".55" stopColor="#2f6f8f" />
          <stop offset="1" stopColor="#152447" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeOpacity=".18" strokeDasharray="2 8" />
      <circle cx="200" cy="200" r="140" fill="none" stroke="currentColor" strokeOpacity=".14" />
      <circle cx="200" cy="200" r="78" fill="url(#earth)" />
      <path d="M150 180c20-10 30 5 45-2s25-20 40-8 5 30-10 35-30-5-45 5-25 0-30-30z" fill="#8be0a4" opacity=".8" />
      <g className="orbit">
        {['🩺', '☀️', '🚀', '🧠', '🌾', '🦆'].map((e, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <text key={i} x={200 + Math.cos(a) * 140} y={200 + Math.sin(a) * 140} fontSize="30" textAnchor="middle" dominantBaseline="central">
              {e}
            </text>
          );
        })}
      </g>
      <text x="200" y="385" textAnchor="middle" fill="currentColor" fillOpacity=".6" fontSize="14" fontFamily="Inter Variable, sans-serif" letterSpacing="4">
        2006 · · · 2026 · · · 2046
      </text>
    </svg>
  );
}

export default function Home() {
  const { t } = useT();
  usePageTitle('Accueil');
  const featured = ['vaccin-village', 'chinguetti-1', 'bouton-pourquoi', 'chaussette'].map((id) => exhibits.find((e) => e.id === id)!);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <p className="kicker">{t('heroKicker')}</p>
          <h1 id="hero-title">
            <span className="glitch fade-title">{t('heroTitle')}</span>
          </h1>
          <p className="lead">{t('heroText')}</p>
          <div className="btn-row" style={{ marginTop: '1.75rem' }}>
            <Link className="btn btn-primary" to="/salles">{t('heroCta')} <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="btn btn-ghost" to="/visites">{t('heroCta2')}</Link>
          </div>
          <div className="hero-stats" aria-label="Le musée en chiffres">
            <div><strong>{exhibits.length}</strong><span>œuvres</span></div>
            <div><strong>{rooms.length}</strong><span>salles</span></div>
            <div><strong>40</strong><span>ans de réussites</span></div>
            <div><strong>7</strong><span>outils pour les IA</span></div>
          </div>
        </div>
        <HeroArt />
      </section>

      <aside className="ai-band" aria-labelledby="ai-title">
        <div className="ai-icon" aria-hidden="true"><Bot size={28} /></div>
        <div>
          <h2 id="ai-title">Nouveau : le musée parle aux IA</h2>
          <p>Claude, ChatGPT ou Cursor peuvent chercher une œuvre, vérifier les places et réserver une visite à votre place, avec votre accord. Regardez-les faire en direct.</p>
        </div>
        <Link className="btn btn-primary" to="/mcp">Ouvrir le Concierge IA <ArrowRight size={18} aria-hidden="true" /></Link>
      </aside>

      <aside className="demo-box" aria-labelledby="demo-title">
        <div>
          <p id="demo-title"><strong><Search size={16} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> {t('demoHint')}</strong></p>
          <p>{t('demoHintText')}</p>
        </div>
        <Link className="btn btn-ghost" to="/reservations/S-2030-SAM-14/verifier">{t('demoHintCta')}</Link>
      </aside>

      <section className="section" aria-labelledby="rooms-title">
        <h2 id="rooms-title">Six salles, quarante ans de réussites</h2>
        <p className="lead">{exhibits.length} œuvres, des faits réels jusqu’en 2026 et des souvenirs du futur au-delà. Choisissez une salle ou laissez-vous guider.</p>
        <div className="grid grid-3">
          {rooms.map((r) => (
            <article key={r.id} className="card" style={{ '--room': r.color } as CSSProperties}>
              <div className="room-band" />
              <div className="emoji" aria-hidden="true">{r.emoji}</div>
              <h3><Link to={`/salles/${r.id}`}>{r.name}</Link></h3>
              <p>{r.intro}</p>
              <p className="meta">{r.floor} · {exhibits.filter((e) => e.room === r.id).length} œuvres</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="feat-title">
        <h2 id="feat-title">Les coups de cœur des gardiens</h2>
        <div className="grid">
          {featured.map((e) => <ExhibitCard key={e.id} e={e} />)}
        </div>
      </section>

      <section className="section" aria-labelledby="tours-title">
        <h2 id="tours-title">Visites guidées</h2>
        <div className="grid">
          {tours.map((tour) => (
            <article key={tour.id} className="card">
              <div className="emoji" aria-hidden="true">{tour.emoji}</div>
              <h3><Link to={`/visites/${tour.id}`}>{tour.title}</Link></h3>
              <p>{tour.pitch}</p>
              <p className="meta">{tour.duration} · {tour.steps.length} étapes · {tour.audience}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
