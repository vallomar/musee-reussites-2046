import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { rooms } from '../data/rooms';
import { exhibits } from '../data/exhibits';
import { tours } from '../data/tours';
import { useT } from '../lib/i18n';
import { usePageTitle } from '../components/Layout';
import ExhibitCard from '../components/ExhibitCard';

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
      <circle cx="200" cy="200" r="190" fill="none" stroke="#2c3870" strokeDasharray="2 8" />
      <circle cx="200" cy="200" r="140" fill="none" stroke="#2c3870" />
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
      <text x="200" y="385" textAnchor="middle" fill="#b9c2de" fontSize="14" fontFamily="Inter Variable, sans-serif" letterSpacing="4">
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
          <h1 id="hero-title" className="fade-title">
            <span className="glitch">{t('heroTitle')}</span>
          </h1>
          <p className="lead">{t('heroText')}</p>
          <div className="btn-row" style={{ marginTop: '1.5rem' }}>
            <Link className="btn btn-primary" to="/salles">{t('heroCta')} <span aria-hidden="true">→</span></Link>
            <Link className="btn btn-ghost" to="/visites">{t('heroCta2')}</Link>
          </div>
        </div>
        <HeroArt />
      </section>

      <aside className="demo-box" aria-labelledby="demo-title">
        <div>
          <p id="demo-title"><strong><span aria-hidden="true">🔎</span> {t('demoHint')}</strong></p>
          <p>{t('demoHintText')}</p>
        </div>
        <Link className="btn btn-primary" to="/reservations/S-2030-SAM-14/verifier">{t('demoHintCta')}</Link>
      </aside>

      <section className="section" aria-labelledby="rooms-title">
        <h2 id="rooms-title">Six salles, quarante ans de réussites</h2>
        <p className="lead">{exhibits.length} œuvres, des faits réels jusqu’en 2026 et des souvenirs du futur au-delà. Choisissez une salle ou laissez-vous guider.</p>
        <div className="grid">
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
