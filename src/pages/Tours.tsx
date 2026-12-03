import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { tours, tourById } from '../data/tours';
import { exhibitById } from '../data/exhibits';
import { roomById } from '../data/rooms';
import { allSlots, slotView, useStore } from '../lib/store';
import { usePageTitle } from '../components/Layout';
import { RealBadge } from '../components/ExhibitCard';

export function Tours() {
  usePageTitle('Visites guidées');
  const { bookings, decisions } = useStore();
  return (
    <>
      <p className="kicker">Visites guidées</p>
      <h1>Suivez le guide</h1>
      <p className="lead">Des parcours commentés, étape par étape, avec narration audio si vous le souhaitez. Vous pouvez aussi réserver une visite avec un vrai guide (imaginaire).</p>
      <div className="grid" style={{ marginTop: '1.5rem' }}>
        {tours.map((t) => {
          const views = allSlots.filter((s) => s.tourId === t.id).map((s) => slotView(s, bookings, decisions));
          return (
            <article key={t.id} className="card">
              <div className="emoji" aria-hidden="true">{t.emoji}</div>
              <h2 style={{ fontSize: '1.3rem' }}><Link to={`/visites/${t.id}`}>{t.title}</Link></h2>
              <p>{t.pitch}</p>
              <p className="meta">{t.duration} · {t.steps.length} étapes · {t.audience} · Guide : {t.guide}</p>
              <ul className="meta" style={{ margin: 0, paddingInlineStart: '1.1rem', position: 'relative', zIndex: 1 }}>
                {views.map((v) => (
                  <li key={v.slot.id}>
                    {v.slot.label} : <strong>{v.displayedFree} places libres</strong>
                    {v.status === 'anomalie' && <> · <Link to={`/reservations/${v.slot.id}/verifier`}>⚠ vérifier ce résultat</Link></>}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function Tour() {
  const { tourId = '' } = useParams();
  const tour = tourById(tourId);
  const [params, setParams] = useSearchParams();
  usePageTitle(tour?.title ?? 'Visite introuvable');
  const [speaking, setSpeaking] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const total = tour?.steps.length ?? 0;
  const raw = parseInt(params.get('etape') ?? '1', 10);
  const step = Math.min(Math.max(Number.isFinite(raw) ? raw : 1, 1), Math.max(total, 1));

  useEffect(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
    if (firstRender.current) { firstRender.current = false; return; }
    headingRef.current?.focus();
  }, [step, canSpeak]);
  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel(); }, [canSpeak]);

  if (!tour) return <p>Visite introuvable. <Link to="/visites">Voir les visites</Link></p>;
  const s = tour.steps[step - 1];
  const e = exhibitById(s.exhibitId)!;
  const room = roomById(e.room)!;
  const go = (n: number) => setParams({ etape: String(n) });

  const speak = () => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(`${e.title}. ${s.narration}`);
    u.lang = 'fr-FR';
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <div style={{ '--room': room.color } as CSSProperties}>
      <nav className="breadcrumb" aria-label="Fil d’Ariane"><Link to="/visites">Visites guidées</Link> › {tour.title}</nav>
      <p className="kicker">{tour.emoji} {tour.title} · avec {tour.guide}</p>
      <ol className="progress" aria-label={`Étape ${step} sur ${total}`}>
        {tour.steps.map((_, i) => <li key={i} className={i < step ? 'done' : ''} aria-hidden="true" />)}
      </ol>
      <p className="sr-only" aria-live="polite">Étape {step} sur {total} : {e.title}</p>
      <section className="panel tour-stage" aria-labelledby="step-title">
        <p style={{ margin: 0, color: 'var(--muted)', fontWeight: 600 }}>Étape {step} / {total} · {room.name} · {e.year}</p>
        <h1 id="step-title" ref={headingRef} tabIndex={-1} style={{ fontSize: 'clamp(1.7rem,4.5vw,2.6rem)', margin: 0 }}>
          <span aria-hidden="true">{e.emoji} </span>{e.title}
        </h1>
        <p className="narration">« {s.narration} »</p>
        <p>{e.description}</p>
        <p><RealBadge real={e.real} /> <Link to={`/oeuvres/${e.id}`}>Voir le cartel complet</Link></p>
        <div className="btn-row">
          <button className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 1}>
            <span aria-hidden="true">←</span> Précédent
          </button>
          {step < total ? (
            <button className="btn btn-primary" onClick={() => go(step + 1)}>
              Suivant <span aria-hidden="true">→</span>
            </button>
          ) : (
            <Link className="btn btn-primary" to="/reservations">Fin de la visite : réserver avec un guide</Link>
          )}
          {canSpeak && (
            <button className="btn btn-ghost" onClick={speak} aria-pressed={speaking}>
              <span aria-hidden="true">{speaking ? '⏹' : '🔊'}</span> {speaking ? 'Arrêter la narration' : 'Écouter la narration'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
