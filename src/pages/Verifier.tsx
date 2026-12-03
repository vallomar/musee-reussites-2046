import { Link, useParams } from 'react-router-dom';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { tourById } from '../data/tours';
import type { Anomaly, Reservation } from '../lib/detective';
import { MISSING_PLACES_ESTIMATE } from '../lib/detective';
import { actions, allSlots, slotView, useStore, type DecisionStatus, type SlotView } from '../lib/store';
import { usePageTitle } from '../components/Layout';
import { TrustBadge, fmtDate, fmtLocal, plural } from '../components/Trust';

/** Phrase d'explication en français, construite à partir des données (jamais écrite en dur). */
export function explain(v: SlotView): string[] {
  const { report, reservations, slot } = v;
  if (!report.anomalies.length) {
    return [`Aucune anomalie : les ${reservations.length} lignes sont uniques et complètes. ${report.before.reserved} places réservées sur ${slot.capacity}, soit ${report.before.free} places libres. Le résultat affiché est fiable.`];
  }
  const byRow = new Map(reservations.map((r) => [r.row, r]));
  const lines = report.anomalies.map((a) => {
    const r = byRow.get(a.rows[0])!;
    if (a.type === 'duplicate') {
      const n = a.rows.length;
      const fois = n === 2 ? 'deux fois' : `${n} fois`;
      return a.estimated
        ? `Les réservations ${a.rows.map((x) => byRow.get(x)!.id).join(' et ')} ont le même visiteur (« ${r.visitor} »), le même horodatage et le même nombre de places : doublon probable, la ligne ${a.affectedRows.join(', ')} est écartée (${plural(-a.reservedDelta, 'place', 'places')}).`
        : `La réservation ${a.reservationId} apparaît ${fois} (lignes ${a.rows.join(' et ')} : même visiteur « ${r.visitor} », même horodatage ${fmtDate(r.createdAt)}, ${plural(r.places ?? 0, 'place', 'places')}). Elle a donc été comptée ${fois} au lieu d’une.`;
    }
    if (a.type === 'missing') {
      return `La réservation ${a.reservationId} (${r.visitor}, ligne ${a.rows[0]}) n’indique pas de nombre de places : le calcul l’a comptée pour 0. Une réservation porte au moins ${MISSING_PLACES_ESTIMATE} place : c’est une estimation minimale, à confirmer auprès du visiteur.`;
    }
    return `La réservation ${a.reservationId} (ligne ${a.rows[0]}) indique ${r.places} place(s), une valeur impossible : elle est écartée du calcul en attendant vérification.`;
  });
  const estimated = report.anomalies.some((a) => a.estimated);
  lines.push(
    `Après correction, il reste ${report.after.reserved} places réservées sur ${slot.capacity}, soit ${report.after.free} places libres${estimated ? ' (estimation)' : ''} au lieu de ${report.before.free}.`,
  );
  return lines;
}

function rowFlag(r: Reservation, anomalies: Anomaly[]) {
  for (const a of anomalies) {
    if (a.type === 'duplicate' && a.affectedRows.includes(r.row)) return { cls: 'row-dup', label: `⚠ Doublon de ${a.rows[0]} : à retirer`, flag: 'flag-dup' };
    if (a.type === 'duplicate' && a.rows[0] === r.row) return { cls: 'row-dup', label: '⚠ Original (gardé)', flag: 'flag-dup' };
    if (a.type === 'missing' && a.rows.includes(r.row)) return { cls: 'row-missing', label: `⚠ Valeur manquante : comptée 0, estimée ${MISSING_PLACES_ESTIMATE}`, flag: 'flag-missing' };
    if (a.type === 'inconsistent' && a.rows.includes(r.row)) return { cls: 'row-missing', label: '⚠ Valeur incohérente : écartée', flag: 'flag-missing' };
  }
  return null;
}

const REPLAY_STEPS = 4;

export default function Verifier() {
  const { slotId = '' } = useParams();
  const slot = allSlots.find((s) => s.id === slotId);
  const { bookings, decisions } = useStore();
  usePageTitle('Data Detective : vérifier ce résultat');

  const [phase, setPhase] = useState(0); // 0 = pas rejoué ; 1..4 étapes ; 4 = terminé
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<DecisionStatus | ''>('');
  const [reason, setReason] = useState('');
  const [by, setBy] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timers = useRef<number[]>([]);
  const logRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  if (!slot) return <p>Créneau introuvable. <Link to="/reservations">Retour aux réservations</Link></p>;
  const v = slotView(slot, bookings, decisions);
  const tour = tourById(slot.tourId)!;
  const { report } = v;
  const hasAnomaly = report.anomalies.length > 0;
  const sentences = explain(v);
  const slotDecisions = decisions.filter((d) => d.slotId === slot.id).slice().reverse();
  const flagged = new Set(report.anomalies.flatMap((a) => a.rows));
  const dup = report.anomalies.find((a) => a.type === 'duplicate');

  const replay = () => {
    timers.current.forEach(clearTimeout);
    const reduce = document.documentElement.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setPhase(REPLAY_STEPS); return; }
    setRunning(true);
    setPhase(1);
    timers.current = [2, 3, 4].map((p, i) =>
      window.setTimeout(() => { setPhase(p); if (p === REPLAY_STEPS) setRunning(false); }, (i + 1) * 1100),
    );
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!status) { setError('Choisissez « Accepter la correction » ou « Laisser à vérifier ».'); return; }
    if (reason.trim().length < 5) { setError('Indiquez un motif (au moins 5 caractères) : il restera visible dans le journal.'); return; }
    const d = actions.decide({
      slotId: slot.id,
      anomalyKeys: report.anomalies.map((a) => a.key),
      status,
      reason: reason.trim(),
      decidedBy: by.trim() || 'Visiteur anonyme',
      before: report.before.free,
      after: report.after.free,
    });
    setError('');
    setReason('');
    setStatus('');
    setToast(`Décision ${d.id} enregistrée : ${status === 'corrige' ? 'correction acceptée' : 'laissé à vérifier'}.`);
    window.setTimeout(() => logRef.current?.focus(), 50);
  };

  const suggestions =
    dup && !dup.estimated
      ? ['Doublon confirmé : même référence, même visiteur, même horodatage.', 'Je préfère contacter la visiteuse avant de supprimer la ligne.']
      : ['Estimation raisonnable, à confirmer plus tard.', 'Il faut d’abord contacter le visiteur.'];

  return (
    <>
      <nav className="breadcrumb" aria-label="Fil d’Ariane">
        <Link to="/reservations">Réservations</Link> › {tour.title}, {slot.label} › Vérifier ce résultat
      </nav>
      <p className="kicker"><span aria-hidden="true">🔎</span> Data Detective · Peut-on faire confiance à ce résultat ?</p>
      <h1 style={{ fontSize: 'clamp(1.8rem,5vw,2.8rem)' }}>
        « {v.displayedFree} places libres »
      </h1>
      <p className="lead" style={{ marginBottom: '.75rem' }}>
        Résultat affiché pour la visite guidée <strong>{tour.title}</strong>, {slot.label} (capacité {slot.capacity} places).
      </p>
      <p><TrustBadge v={v} /></p>

      <section className="verdict" aria-labelledby="bref" style={hasAnomaly ? { borderColor: 'var(--warn)', background: 'color-mix(in srgb, var(--warn) 10%, transparent)' } : undefined}>
        <h2 id="bref" style={{ fontSize: '1.15rem', marginBottom: '.4rem' }}>En bref</h2>
        {hasAnomaly ? (
          <p style={{ margin: 0 }}>
            <span aria-hidden="true">⚠ </span>
            Le chiffre initial <strong>{report.before.free}</strong> est faux de <strong>{plural(Math.abs(report.delta), 'place', 'places')}</strong> :{' '}
            {dup && !dup.estimated ? <>la réservation <strong>{dup.reservationId}</strong> a été comptée deux fois.</> : <>une donnée est {report.anomalies[0].type === 'missing' ? 'manquante' : 'incohérente'}.</>}{' '}
            Après correction, il {report.after.free > 1 ? 'devrait y avoir' : 'devrait rester'} <strong>{report.after.free} places libres</strong>
            {report.anomalies.some((a) => a.estimated) ? ' (estimation)' : ''}.
          </p>
        ) : (
          <p style={{ margin: 0 }}><span aria-hidden="true">✓ </span>{sentences[0]}</p>
        )}
      </section>

      {/* ───────── (a) Source et règle */}
      <section className="panel" aria-labelledby="s1">
        <h2 id="s1"><span className="step-num" aria-hidden="true">1</span> D’où vient ce chiffre ?</h2>
        <p>Règle de calcul utilisée par la billetterie :</p>
        <p className="formula">
          places libres = capacité − somme des places réservées<br />
          <span style={{ paddingInlineStart: '7.2em' }}>= {slot.capacity}</span> − {report.before.reserved} <span> = <strong>{report.before.free}</strong></span>
        </p>
        <p>Données sources : les {reservations(v)} lignes de réservation enregistrées pour ce créneau. Les lignes signalées sont surlignées <strong>et</strong> marquées d’un texte dans la colonne « Contrôle ».</p>
        <div className="table-wrap">
          <table>
            <caption>Réservations du créneau {slot.id} ({tour.title}, {slot.label})</caption>
            <thead>
              <tr>
                <th scope="col">Ligne</th>
                <th scope="col">Référence</th>
                <th scope="col">Visiteur</th>
                <th scope="col" className="num">Places</th>
                <th scope="col">Horodatage</th>
                <th scope="col">Contrôle</th>
              </tr>
            </thead>
            <tbody>
              {v.reservations.map((r) => {
                const f = rowFlag(r, report.anomalies);
                const show = f && (phase >= 2 || phase === 0);
                const isNew = r.row.startsWith('V');
                return (
                  <tr key={r.row} className={show ? f!.cls : isNew ? 'row-new' : ''}>
                    <td>{r.row}</td>
                    <td>{r.id}</td>
                    <td>{r.visitor}</td>
                    <td className="num">{r.places ?? <em>vide</em>}</td>
                    <td>{fmtDate(r.createdAt)}</td>
                    <td>
                      {show ? <span className={`flag ${f!.flag}`}>{f!.label}</span> : flagged.has(r.row) ? '…' : isNew ? 'Ajoutée par un visiteur ✓' : <span>✓ OK</span>}
                    </td>
                  </tr>
                );
              })}
              <tr className="total">
                <td colSpan={3}>Total compté par le calcul affiché</td>
                <td className="num">{report.before.reserved}</td>
                <td colSpan={2}>→ {slot.capacity} − {report.before.reserved} = {report.before.free} places libres</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ───────── (b) Rejouer */}
      <section className="panel" aria-labelledby="s2">
        <h2 id="s2"><span className="step-num" aria-hidden="true">2</span> Rejouer le cas et comparer</h2>
        <p>Le contrôle relit chaque ligne, cherche les doublons (même référence, ou même visiteur au même instant), les valeurs manquantes et les valeurs impossibles, puis recalcule avec la même règle.</p>
        <button className="btn btn-primary" onClick={replay} disabled={running} aria-describedby="replay-live">
          <span aria-hidden="true">▶</span> {phase === 0 ? 'Rejouer le cas' : 'Rejouer encore'}
        </button>
        <ol className="replay-steps" aria-label="Étapes du contrôle">
          <li className={phase >= 1 || phase === 0 ? 'on' : ''}>
            <span className="ico" aria-hidden="true">①</span>
            <span><strong>Résultat initial :</strong> {slot.capacity} − {report.before.reserved} = {report.before.free} places libres.</span>
          </li>
          <li className={phase >= 2 || phase === 0 ? 'on' : ''}>
            <span className="ico" aria-hidden="true">②</span>
            <span><strong>Détection :</strong> {hasAnomaly ? `${plural(report.anomalies.length, 'anomalie trouvée', 'anomalies trouvées')} (${report.anomalies.map((a) => (a.type === 'duplicate' ? `doublon ${a.reservationId}` : a.type === 'missing' ? `valeur manquante ${a.reservationId}` : `valeur incohérente ${a.reservationId}`)).join(', ')}).` : 'aucune anomalie.'}</span>
          </li>
          <li className={phase >= 3 || phase === 0 ? 'on' : ''}>
            <span className="ico" aria-hidden="true">③</span>
            <span><strong>Recalcul :</strong> {report.before.reserved} {report.after.reserved >= report.before.reserved ? '+' : '−'} {Math.abs(report.after.reserved - report.before.reserved)} = {report.after.reserved} places réservées, puis {slot.capacity} − {report.after.reserved} = {report.after.free}.</span>
          </li>
          <li className={phase >= 4 || phase === 0 ? 'on' : ''}>
            <span className="ico" aria-hidden="true">④</span>
            <span><strong>Résultat estimé après correction :</strong> {report.after.free} places libres.</span>
          </li>
        </ol>
        <p id="replay-live" className="sr-only" aria-live="polite">
          {phase === REPLAY_STEPS ? `Contrôle rejoué : avant ${report.before.free}, après correction ${report.after.free}, écart ${report.delta >= 0 ? '+' : ''}${report.delta}.` : ''}
        </p>

        <div className="compare" role="group" aria-label="Comparaison avant et après correction">
          <div className="box before">
            <div>Avant (affiché)</div>
            <div className="big">{report.before.free}</div>
            <div>{report.before.reserved} réservées / {slot.capacity}</div>
          </div>
          <div className="arrow">écart<br />{report.delta >= 0 ? '+' : ''}{report.delta}<br /><span aria-hidden="true">→</span></div>
          <div className="box after">
            <div>Après correction{report.anomalies.some((a) => a.estimated) ? ' (estimé)' : ''}</div>
            <div className="big">{report.after.free}</div>
            <div>{report.after.reserved} réservées / {slot.capacity}</div>
          </div>
        </div>
        <div className="verdict">
          {sentences.map((s, i) => <p key={i} style={{ margin: i === sentences.length - 1 ? 0 : '0 0 .5rem' }}>{s}</p>)}
        </div>
      </section>

      {/* ───────── (c) Décision */}
      <section className="panel" aria-labelledby="s3">
        <h2 id="s3"><span className="step-num" aria-hidden="true">3</span> Votre décision</h2>
        {hasAnomaly ? (
          <form onSubmit={submit} noValidate style={{ display: 'grid', gap: '1rem' }}>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 700, marginBottom: '.5rem' }}>Que faire de cette anomalie ?</legend>
              <div className="btn-row">
                <button type="button" className="btn btn-ok" aria-pressed={status === 'corrige'} onClick={() => setStatus('corrige')} style={status === 'corrige' ? { outline: '3px solid var(--text)', outlineOffset: 2 } : undefined}>
                  <span aria-hidden="true">✓</span> Accepter la correction ({report.after.free} places)
                </button>
                <button type="button" className="btn btn-warn" aria-pressed={status === 'a-verifier'} onClick={() => setStatus('a-verifier')} style={status === 'a-verifier' ? { outline: '3px solid var(--text)', outlineOffset: 2 } : undefined}>
                  <span aria-hidden="true">⏳</span> Laisser « à vérifier » ({report.before.free} places)
                </button>
              </div>
            </fieldset>
            <div>
              <label htmlFor="reason">Motif (obligatoire, restera visible)</label>
              <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={240} aria-invalid={!!error && reason.trim().length < 5} aria-describedby="reason-help" />
              <p id="reason-help" style={{ fontSize: '.85rem', color: 'var(--muted)', margin: '.3rem 0 0' }}>Suggestions :</p>
              <div className="btn-row" style={{ gap: '.4rem', marginTop: '.3rem' }}>
                {suggestions.map((s) => <button key={s} type="button" className="chip" onClick={() => setReason(s)}>{s}</button>)}
              </div>
            </div>
            <div>
              <label htmlFor="by">Décidé par (facultatif, un pseudonyme suffit)</label>
              <input id="by" value={by} onChange={(e) => setBy(e.target.value)} maxLength={30} placeholder="Visiteur anonyme" autoComplete="off" />
            </div>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div><button className="btn btn-primary" type="submit">Enregistrer la décision</button></div>
          </form>
        ) : (
          <p>Rien à décider : aucune anomalie n’a été trouvée pour ce créneau. Pour voir le contrôle en action, ouvrez le <Link to={`/reservations/S-2030-SAM-14/verifier`}>créneau de démonstration</Link>.</p>
        )}
      </section>

      {/* ───────── Journal */}
      <section className="panel" aria-labelledby="s4">
        <h2 id="s4" ref={logRef} tabIndex={-1}><span className="step-num" aria-hidden="true">4</span> Journal des décisions</h2>
        <p style={{ color: 'var(--muted)' }}>Les données brutes ne sont jamais modifiées : la correction s’applique par-dessus, et chaque décision reste tracée (qui, quand, quoi, pourquoi). Le journal est conservé dans ce navigateur, même après rechargement.</p>
        {slotDecisions.length === 0 ? (
          <p>Aucune décision pour l’instant.</p>
        ) : (
          <ol className="log" reversed>
            {slotDecisions.map((d) => {
              const current = v.decision?.id === d.id;
              return (
                <li key={d.id} style={current ? { borderColor: 'var(--accent)' } : undefined}>
                  <div className="log-head">
                    <strong style={{ color: 'var(--text)' }}>{d.id}</strong>
                    <span className={`trust ${d.status === 'corrige' ? 'trust-corrige' : 'trust-a-verifier'}`}>
                      <span aria-hidden="true">{d.status === 'corrige' ? '✓' : '⏳'}</span> {d.status === 'corrige' ? 'Corrigé' : 'À vérifier'}
                    </span>
                    <time dateTime={d.at}>{fmtLocal(d.at)}</time>
                    <span>par {d.decidedBy}</span>
                    {current ? <span style={{ color: 'var(--accent)', fontWeight: 700 }}>· décision en vigueur</span> : <span>· remplacée</span>}
                  </div>
                  <p style={{ margin: '.4rem 0 .2rem' }}>Motif : <q>{d.reason}</q></p>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '.9rem' }}>
                    Résultat avant : {d.before} · après correction : {d.after} · valeur retenue à l’affichage : <strong>{d.status === 'corrige' ? d.after : d.before}</strong>
                  </p>
                </li>
              );
            })}
          </ol>
        )}
        <div className="btn-row" style={{ marginTop: '1rem' }}>
          <Link className="btn btn-ghost" to={`/reservations#${slot.id}`}><span aria-hidden="true">←</span> Voir le chiffre sur la page Réservations</Link>
          <button className="btn btn-danger" onClick={() => { actions.resetDemo(); setPhase(0); setToast('Démo réinitialisée : données d’origine restaurées, journal vidé.'); }}>
            <span aria-hidden="true">↺</span> Réinitialiser la démo
          </button>
        </div>
      </section>

      <p style={{ marginTop: '1.5rem', color: 'var(--muted)' }}>
        Autres créneaux : {allSlots.filter((s) => s.id !== slot.id).map((s, i) => (
          <span key={s.id}>{i > 0 && ' · '}<Link to={`/reservations/${s.id}/verifier`}>{tourById(s.tourId)!.title}, {s.label}{s.demo === 'missing' ? ' (valeur manquante)' : ''}</Link></span>
        ))}
      </p>

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

const reservations = (v: SlotView) => v.reservations.length;
