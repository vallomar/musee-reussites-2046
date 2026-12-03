import { Link } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { tours, tourById } from '../data/tours';
import { DEMO_SLOT_ID, type Slot } from '../data/slots';
import { actions, allSlots, slotView, useStore } from '../lib/store';
import { usePageTitle } from '../components/Layout';
import { TrustBadge, plural } from '../components/Trust';

function SlotCard({ slot }: { slot: Slot }) {
  const { bookings, decisions } = useStore();
  const v = slotView(slot, bookings, decisions);
  const [name, setName] = useState('');
  const [places, setPlaces] = useState(1);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const max = Math.max(0, Math.min(6, v.displayedFree));
  const tour = tourById(slot.tourId)!;
  const uid = slot.id;

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!name.trim()) { setErr('Indiquez un prénom ou un pseudonyme.'); setMsg(''); return; }
    if (places < 1 || places > max) { setErr(`Choisissez entre 1 et ${max} place(s).`); setMsg(''); return; }
    const out = await actions.addBooking(slot.id, name, places);
    if (!out.ok) { setErr(out.error); setMsg(''); return; }
    const r = out.reservation;
    setErr('');
    setMsg(`Réservation ${r.id} enregistrée : ${plural(places, 'place', 'places')} pour ${r.visitor}. Bonne visite !`);
    setName('');
    setPlaces(1);
  };

  return (
    <article className={`card slot-card ${slot.demo === 'duplicate' ? 'slot-demo' : ''}`} aria-labelledby={`t-${uid}`} id={uid}>
      {slot.demo === 'duplicate' && <p className="kicker" style={{ color: 'var(--warn)', margin: 0 }}><span aria-hidden="true">🔎</span> Créneau de démonstration Data Detective</p>}
      <h3 id={`t-${uid}`} style={{ margin: 0 }}>
        {tour.title}, {slot.label}
      </h3>
      <p className="free-number" aria-live="polite">
        {v.displayedFree} <small>places libres sur {slot.capacity}</small>
      </p>
      <div><TrustBadge v={v} /></div>
      {v.decision && (
        <p className="reason-note">
          Décision {v.decision.id} : <q>{v.decision.reason}</q> ({v.decision.decidedBy})
        </p>
      )}
      <Link
        className={`btn ${v.status === 'anomalie' || v.status === 'a-verifier' ? 'check-btn' : 'btn-ghost'}`}
        to={`/reservations/${slot.id}/verifier`}
        aria-label={`Vérifier ce résultat : ${v.displayedFree} places libres, ${tour.title}, ${slot.label}`}
      >
        <span aria-hidden="true">🔎</span> Vérifier ce résultat
      </Link>
      <form onSubmit={submit} noValidate aria-label={`Réserver : ${tour.title}, ${slot.label}`} style={{ display: 'grid', gap: '.6rem', marginTop: '.5rem' }}>
        <div>
          <label htmlFor={`n-${uid}`}>Prénom ou pseudonyme</label>
          <input id={`n-${uid}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="off" aria-invalid={!!err && !name.trim()} aria-describedby={err ? `e-${uid}` : undefined} />
        </div>
        <div>
          <label htmlFor={`p-${uid}`}>Nombre de places</label>
          <select id={`p-${uid}`} value={places} onChange={(e) => setPlaces(+e.target.value)} disabled={max === 0}>
            {Array.from({ length: Math.max(max, 1) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={max === 0}>{max === 0 ? 'Complet' : 'Réserver'}</button>
        {err && <p className="field-error" id={`e-${uid}`} role="alert">{err}</p>}
        {msg && <p role="status" style={{ color: 'var(--ok)', margin: 0 }}>{msg}</p>}
      </form>
    </article>
  );
}

export default function Reservations() {
  usePageTitle('Réservations');
  const [resetMsg, setResetMsg] = useState('');
  return (
    <>
      <p className="kicker">Billetterie · gratuite et sans compte</p>
      <h1>Réserver une visite guidée</h1>
      <p className="lead">Choisissez un créneau. Chaque visite a un nombre de places limité. Et chaque nombre affiché ici peut être vérifié : cliquez sur « Vérifier ce résultat » pour voir d’où il vient.</p>

      <aside className="demo-box" aria-labelledby="dd-hint">
        <div>
          <p id="dd-hint"><strong><span aria-hidden="true">🔎</span> Mode démo jury · Data Detective</strong></p>
          <p>Le créneau « Les inventions de 2030, samedi 14:00 » affiche 12 places libres. Est-ce juste ? Cliquez sur « Vérifier ce résultat ».</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-primary" to={`/reservations/${DEMO_SLOT_ID}/verifier`}>Vérifier les 12 places libres</Link>
          <button className="btn btn-ghost" onClick={() => { actions.resetDemo(); setResetMsg('Démo réinitialisée : données d’origine restaurées, journal vidé.'); }}>
            <span aria-hidden="true">↺</span> Réinitialiser la démo
          </button>
        </div>
        {resetMsg && <p role="status" style={{ width: '100%' }}>{resetMsg}</p>}
      </aside>

      {tours.map((t) => (
        <section key={t.id} className="section" aria-labelledby={`sec-${t.id}`}>
          <h2 id={`sec-${t.id}`}><span aria-hidden="true">{t.emoji} </span>{t.title}</h2>
          <p style={{ color: 'var(--muted)' }}>{t.duration} · {t.audience} · <Link to={`/visites/${t.id}`}>Découvrir le parcours</Link></p>
          <div className="grid">
            {allSlots.filter((s) => s.tourId === t.id).map((s) => <SlotCard key={s.id} slot={s} />)}
          </div>
        </section>
      ))}
    </>
  );
}
