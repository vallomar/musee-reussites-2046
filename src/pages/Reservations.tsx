import { Link } from 'react-router-dom';
import { useEffect, useState, type FormEvent } from 'react';
import { Bot, Search, RotateCcw, Ticket } from 'lucide-react';
import { tours, tourById } from '../data/tours';
import { DEMO_SLOT_ID, type Slot } from '../data/slots';
import { actions, allSlots, slotView, useStore, MAX_PLACES_PER_BOOKING } from '../lib/store';
import { usePageTitle } from '../components/Layout';
import { TrustBadge, plural } from '../components/Trust';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { useOffline } from '../lib/offline';

function SlotCard({ slot }: { slot: Slot }) {
  const { bookings, decisions, lastMcpBookingAt } = useStore();
  const v = slotView(slot, bookings, decisions);
  const [name, setName] = useState('');
  const [places, setPlaces] = useState(1);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const { online } = useOffline();
  const max = Math.max(0, Math.min(MAX_PLACES_PER_BOOKING, v.displayedFree));
  const tour = tourById(slot.tourId)!;
  const uid = slot.id;
  const fromAi = bookings.filter((b) => b.slotId === slot.id);
  const lastAi = fromAi.at(-1);

  // une réservation arrivée par le serveur MCP fait « pulser » la carte concernée
  useEffect(() => {
    if (!lastMcpBookingAt || !lastAi || Date.now() - Date.parse(lastAi.createdAt) > 15000) return;
    setFlash(true);
    const id = window.setTimeout(() => setFlash(false), 1800);
    return () => clearTimeout(id);
  }, [lastMcpBookingAt, lastAi]);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!name.trim()) { setErr('Indiquez un prénom ou un pseudonyme.'); setMsg(''); return; }
    if (places < 1 || places > max) { setErr(`Choisissez entre 1 et ${max} place(s).`); setMsg(''); return; }
    setBusy(true);
    const out = await actions.addBooking(slot.id, name, places);
    setBusy(false);
    if (!out.ok) { setErr(out.error); setMsg(''); return; }
    const r = out.reservation;
    setErr('');
    setMsg(`Réservation ${r.id} enregistrée : ${plural(places, 'place', 'places')} pour ${r.visitor}. Bonne visite !`);
    setName('');
    setPlaces(1);
  };

  const pct = Math.round((1 - v.displayedFree / slot.capacity) * 100);

  return (
    <article className={`card slot-card ${slot.demo === 'duplicate' ? 'slot-demo' : ''} ${flash ? 'mcp-flash' : ''}`} aria-labelledby={`t-${uid}`} id={uid}>
      {slot.demo === 'duplicate' && <p className="eyebrow" style={{ color: 'var(--warn)', margin: 0 }}><Search size={14} aria-hidden="true" /> Créneau de démonstration Data Detective</p>}
      <h3 id={`t-${uid}`} style={{ fontSize: '1.15rem' }}>
        {tour.title}, {slot.label}
      </h3>
      <p className="free-number" aria-live="polite">
        <AnimatedNumber value={v.displayedFree} /> <small>places libres sur {slot.capacity}</small>
      </p>
      <div className="meter" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
      <div className="btn-row" style={{ gap: '.5rem' }}>
        <TrustBadge v={v} />
        {fromAi.length > 0 && <span className="source-chip"><Ticket size={14} aria-hidden="true" /> {fromAi.length} nouvelle(s) réservation(s)</span>}
      </div>
      {v.decision && (
        <p className="reason-note">
          Décision {v.decision.id} : <q>{v.decision.reason}</q> ({v.decision.decidedBy})
        </p>
      )}
      <Link
        className={`btn btn-sm ${v.status === 'anomalie' || v.status === 'a-verifier' ? 'check-btn' : 'btn-ghost'}`}
        to={`/reservations/${slot.id}/verifier`}
        aria-label={`Vérifier ce résultat : ${v.displayedFree} places libres, ${tour.title}, ${slot.label}`}
        style={{ position: 'relative', zIndex: 2 }}
      >
        <Search size={16} aria-hidden="true" /> Vérifier ce résultat
      </Link>
      <form onSubmit={submit} noValidate aria-label={`Réserver : ${tour.title}, ${slot.label}`} style={{ display: 'grid', gap: '.7rem', marginTop: '.5rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 6rem', gap: '.6rem' }}>
          <div>
            <label htmlFor={`n-${uid}`}>Prénom ou pseudonyme</label>
            <input id={`n-${uid}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="off" aria-invalid={!!err && !name.trim()} aria-describedby={err ? `e-${uid}` : undefined} />
          </div>
          <div>
            <label htmlFor={`p-${uid}`}>Places</label>
            <select id={`p-${uid}`} value={places} onChange={(e) => setPlaces(+e.target.value)} disabled={max === 0}>
              {Array.from({ length: Math.max(max, 1) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" type="submit" disabled={max === 0 || busy || !online}>{!online ? 'Indisponible hors ligne' : max === 0 ? 'Complet' : busy ? 'Réservation…' : 'Réserver'}</button>
        {err && <p className="field-error" id={`e-${uid}`} role="alert">{err}</p>}
        {msg && <p role="status" className="inline-status">{msg}</p>}
      </form>
    </article>
  );
}

export default function Reservations() {
  usePageTitle('Réservations');
  const { bookings, decisions, sync } = useStore();
  const [resetMsg, setResetMsg] = useState('');
  const { online } = useOffline();
  const demo = slotView(allSlots.find((s) => s.id === DEMO_SLOT_ID)!, bookings, decisions);
  return (
    <>
      <p className="kicker">Billetterie · gratuite et sans compte</p>
      <h1>Réserver une visite guidée</h1>
      <p className="lead">Choisissez un créneau. Chaque visite a un nombre de places limité. Et chaque nombre affiché ici peut être vérifié : cliquez sur « Vérifier ce résultat » pour voir d’où il vient.</p>
      <div className="btn-row">
        <span className={`sync-chip ${sync === 'live' ? 'is-live' : ''}`} title="Les places sont partagées avec le serveur MCP">
          <span className="pulse" aria-hidden="true" />
          {sync === 'live' ? 'Places en direct, partagées avec les IA' : sync === 'connecting' ? 'Connexion au serveur…' : 'Mode hors ligne : réservations gardées dans ce navigateur'}
        </span>
        <Link to="/mcp" className="source-chip"><Bot size={14} aria-hidden="true" /> Une IA peut aussi réserver ici : voir le Concierge IA</Link>
      </div>

      {!online && (
        <p className="notice" role="status" style={{ marginTop: '1rem', borderColor: 'var(--warn)' }}>
          <strong>Réservation indisponible hors ligne.</strong> La réservation a besoin d’Internet : rien n’est mis en attente ni envoyé plus tard. Le <Link to="/assistant">guide du musée</Link> reste disponible sans connexion.
        </p>
      )}

      <aside className="demo-box" aria-labelledby="dd-hint">
        <div>
          <p id="dd-hint"><strong><Search size={16} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> Mode démo jury · Data Detective</strong></p>
          <p>Le créneau « Les inventions de 2030, samedi 14:00 » affiche {demo.displayedFree} places libres. Est-ce juste ? Cliquez sur « Vérifier ce résultat ».</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-primary" to={`/reservations/${DEMO_SLOT_ID}/verifier`}>Vérifier les {demo.displayedFree} places libres</Link>
          <button className="btn btn-ghost" onClick={() => { actions.resetDemo(); setResetMsg('Démo réinitialisée : données d’origine restaurées, journal vidé.'); }}>
            <RotateCcw size={16} aria-hidden="true" /> Réinitialiser la démo
          </button>
        </div>
        {resetMsg && <p role="status" className="inline-status" style={{ width: '100%' }}>{resetMsg}</p>}
      </aside>

      {tours.map((t) => (
        <section key={t.id} className="section" aria-labelledby={`sec-${t.id}`} style={{ marginTop: '3rem' }}>
          <h2 id={`sec-${t.id}`} style={{ fontSize: 'var(--step-2)' }}><span aria-hidden="true">{t.emoji} </span>{t.title}</h2>
          <p className="muted">{t.duration} · {t.audience} · <Link to={`/visites/${t.id}`}>Découvrir le parcours</Link></p>
          <div className="grid">
            {allSlots.filter((s) => s.tourId === t.id).map((s) => <SlotCard key={s.id} slot={s} />)}
          </div>
        </section>
      ))}
    </>
  );
}
