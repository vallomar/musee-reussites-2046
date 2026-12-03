import { Link, useParams } from 'react-router-dom';
import { useMemo, useState, type CSSProperties } from 'react';
import { rooms, roomById } from '../data/rooms';
import { exhibits, exhibitById, exhibitsByRoom } from '../data/exhibits';
import { tours } from '../data/tours';
import { usePageTitle } from '../components/Layout';
import ExhibitCard, { RealBadge } from '../components/ExhibitCard';

export function Rooms() {
  usePageTitle('Salles');
  return (
    <>
      <p className="kicker">Plan du musée</p>
      <h1>Les salles</h1>
      <p className="lead">Chaque salle raconte une grande famille de réussites. Les œuvres y sont rangées de la plus ancienne à la plus récente.</p>
      <div className="grid grid-3" style={{ marginTop: '1.5rem' }}>
        {rooms.map((r) => (
          <article key={r.id} className="card" style={{ '--room': r.color } as CSSProperties}>
            <div className="room-band" />
            <div className="emoji" aria-hidden="true">{r.emoji}</div>
            <h2 style={{ fontSize: '1.3rem' }}><Link to={`/salles/${r.id}`}>{r.name}</Link></h2>
            <p>{r.intro}</p>
            <p className="meta">{r.floor} · {exhibitsByRoom(r.id).length} œuvres</p>
          </article>
        ))}
      </div>
    </>
  );
}

export function Room() {
  const { roomId = '' } = useParams();
  const room = roomById(roomId);
  usePageTitle(room?.name ?? 'Salle introuvable');
  if (!room) return <NotFound />;
  const list = exhibitsByRoom(room.id);
  const idx = rooms.findIndex((r) => r.id === room.id);
  const next = rooms[(idx + 1) % rooms.length];
  return (
    <div style={{ '--room': room.color } as CSSProperties}>
      <nav className="breadcrumb" aria-label="Fil d’Ariane"><Link to="/salles">Salles</Link> › {room.name}</nav>
      <p className="kicker room-ink">{room.floor}</p>
      <h1><span aria-hidden="true">{room.emoji} </span>{room.name}</h1>
      <p className="lead">{room.intro}</p>
      <div className="grid grid-3" style={{ marginTop: '1.5rem' }}>
        {list.map((e) => <ExhibitCard key={e.id} e={e} headingLevel={2} />)}
      </div>
      <p style={{ marginTop: '2rem' }}>
        <Link className="btn btn-ghost" to={`/salles/${next.id}`}>Salle suivante : {next.name} <span aria-hidden="true">→</span></Link>
      </p>
    </div>
  );
}

export function ExhibitPage() {
  const { exhibitId = '' } = useParams();
  const e = exhibitById(exhibitId);
  usePageTitle(e?.title ?? 'Œuvre introuvable');
  if (!e) return <NotFound />;
  const room = roomById(e.room)!;
  const inv = `INV. ${e.year}-${String(exhibits.indexOf(e) + 1).padStart(3, '0')}`;
  const inTours = tours.filter((t) => t.steps.some((s) => s.exhibitId === e.id));
  const siblings = exhibitsByRoom(e.room);
  const i = siblings.findIndex((x) => x.id === e.id);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  return (
    <>
      <nav className="breadcrumb" aria-label="Fil d’Ariane">
        <Link to="/salles">Salles</Link> › <Link to={`/salles/${room.id}`}>{room.name}</Link> › {e.title}
      </nav>
      <div className="exhibit-layout">
        <div className="exhibit-art" aria-hidden="true" style={{ '--room': room.color } as CSSProperties}>{e.emoji}</div>
        <article className="cartel" aria-labelledby="ex-title">
          <p className="inv">{inv} · {room.name.toUpperCase()}</p>
          <h1 id="ex-title">{e.title}</h1>
          <p><RealBadge real={e.real} /></p>
          <p style={{ fontSize: '1.1rem' }}>{e.description}</p>
          <dl>
            <dt>Année</dt><dd>{e.year}</dd>
            <dt>Par</dt><dd>{e.inventor}</dd>
            <dt>Origine</dt><dd>{e.country}</dd>
            <dt>Impact</dt><dd>{e.impact}</dd>
          </dl>
          <p>{e.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</p>
          {inTours.length > 0 && (
            <p>À voir dans la visite : {inTours.map((t, k) => (
              <span key={t.id}>{k > 0 && ', '}<Link to={`/visites/${t.id}`}>{t.title}</Link></span>
            ))}</p>
          )}
          {e.visitorNote && (
            <aside className="visitor-note" aria-label="Mot laissé par un visiteur">
              <p><strong>Mot laissé par un visiteur</strong> (contenu non vérifié, affiché tel quel)</p>
              <p><q>{e.visitorNote}</q></p>
              <p>Ce commentaire cache une instruction destinée aux IA. Le serveur MCP la neutralise : <Link to="/mcp#trap-h">voir le piège en action</Link>.</p>
            </aside>
          )}
          {e.id === 'bouton-pourquoi' && (
            <p><Link to="/reservations/S-2030-SAM-14/verifier">Essayer le bouton « Pourquoi ? » sur un vrai chiffre du musée →</Link></p>
          )}
        </article>
      </div>
      <nav className="btn-row" aria-label="Œuvres voisines" style={{ marginTop: '2rem' }}>
        {prev && <Link className="btn btn-ghost" to={`/oeuvres/${prev.id}`}><span aria-hidden="true">←</span> {prev.title}</Link>}
        {next && <Link className="btn btn-ghost" to={`/oeuvres/${next.id}`}>{next.title} <span aria-hidden="true">→</span></Link>}
      </nav>
    </>
  );
}

export function Timeline() {
  usePageTitle('Frise chronologique');
  const [q, setQ] = useState('');
  const [room, setRoom] = useState('');
  const [from, setFrom] = useState(2006);
  const [to, setTo] = useState(2046);
  const years = Array.from({ length: 41 }, (_, i) => 2006 + i);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
    return exhibits
      .filter((e) => (!room || e.room === room) && e.year >= Math.min(from, to) && e.year <= Math.max(from, to))
      .filter((e) => {
        if (!needle) return true;
        const hay = [e.title, e.description, e.inventor, e.country, ...e.tags].join(' ').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
        return hay.includes(needle);
      })
      .sort((a, b) => a.year - b.year);
  }, [q, room, from, to]);

  const firstFuture = list.findIndex((e) => e.year > 2026);

  return (
    <>
      <p className="kicker">2006 → 2046</p>
      <h1>Frise chronologique</h1>
      <p className="lead">Quarante ans en un défilement. Filtrez par salle, par période ou cherchez un mot (essayez « Mauritanie » ou « drôle »).</p>
      <form className="filters" role="search" aria-label="Filtrer la frise" onSubmit={(ev) => ev.preventDefault()}>
        <div className="f-search">
          <label htmlFor="q">Rechercher</label>
          <input id="q" type="search" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="ex. solaire, Nouadhibou, Lépine…" />
        </div>
        <div>
          <label htmlFor="room">Salle</label>
          <select id="room" value={room} onChange={(ev) => setRoom(ev.target.value)}>
            <option value="">Toutes les salles</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="from">De</label>
          <select id="from" value={from} onChange={(ev) => setFrom(+ev.target.value)}>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="to">À</label>
          <select id="to" value={to} onChange={(ev) => setTo(+ev.target.value)}>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
      </form>
      <p role="status" aria-live="polite" style={{ marginTop: '1rem', color: 'var(--muted)' }}>
        {list.length} œuvre{list.length > 1 ? 's' : ''} affichée{list.length > 1 ? 's' : ''}
      </p>
      {list.length === 0 ? (
        <p>Aucune œuvre ne correspond. Nos souvenirs sont peut-être un peu flous : essayez un autre mot.</p>
      ) : (
        <ol className="timeline">
          {list.map((e, i) => {
            const r = roomById(e.room)!;
            return (
              <li key={e.id}>
                {i === firstFuture && <p className="tl-2026"><span aria-hidden="true">⏳</span> Aujourd’hui, 2026 : au-delà, ce sont des souvenirs du futur</p>}
                <div className="tl-item">
                  <div className="tl-year">{e.year}</div>
                  <article className="card" style={{ '--room': r.color } as CSSProperties}>
                    <h2 style={{ fontSize: '1.15rem', margin: 0 }}>
                      <span aria-hidden="true">{e.emoji} </span><Link to={`/oeuvres/${e.id}`}>{e.title}</Link>
                    </h2>
                    <p>{r.name} · {e.country}</p>
                    <div><RealBadge real={e.real} /></div>
                  </article>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}

export function About() {
  usePageTitle('À propos');
  return (
    <>
      <p className="kicker">À propos</p>
      <h1>Un musée né d’un souvenir</h1>
      <div style={{ maxWidth: '70ch' }}>
        <p className="lead">Pour sa 20e édition, la Nuit de l’Info nous a envoyés en 2046. Nous en sommes revenus avec des souvenirs qui s’effacent. Ce musée les rassemble avant qu’il ne soit trop tard.</p>
        <h2>Ce qui est vrai, ce qui est imaginé</h2>
        <p>Les œuvres datées de 2006 à 2025 portent l’étiquette <strong>« Fait réel »</strong> : ce sont de vraies réussites (CRISPR, vaccins à ARN messager, Grande Muraille verte, M-Pesa, télescope James-Webb…). Toutes les œuvres postérieures portent l’étiquette <strong>« Souvenir du futur »</strong> : elles sont inventées, mais plausibles. Les personnes et collectifs du futur sont fictifs.</p>
        <h2>Un musée ouvert à tous</h2>
        <ul>
          <li>Navigation complète au clavier, lien d’évitement et focus toujours visible.</li>
          <li>Trois tailles de texte, un mode contraste élevé et un mode sans animation (respecte aussi le réglage de votre appareil).</li>
          <li>Interface en français, anglais et arabe (écriture de droite à gauche).</li>
          <li>Narration audio des visites guidées grâce à la synthèse vocale de votre navigateur.</li>
          <li>Conçu d’abord pour le téléphone, sans compte, sans publicité, sans traceur.</li>
        </ul>
        <h2>Data Detective : peut-on faire confiance à ce chiffre ?</h2>
        <p>Le nombre de places libres affiché pour chaque visite est vérifiable : on peut voir les réservations utilisées, la règle de calcul, rejouer une incohérence (une réservation comptée deux fois) et décider de corriger ou de laisser l’anomalie à vérifier. <Link to="/reservations/S-2030-SAM-14/verifier">Essayer le contrôle</Link>.</p>
        <h2>Données personnelles</h2>
        <p>Aucune. Les réservations et décisions que vous faites sont stockées uniquement dans votre navigateur (localStorage). Un prénom ou un pseudonyme suffit, aucun paiement.</p>
        <h2>L’équipe</h2>
        <p>MAURINIGHT, Faculté des sciences et techniques, Université de Nouakchott (Mauritanie). Code source libre sous licence MIT : <a href="https://github.com/vallomar/musee-reussites-2046">github.com/vallomar/musee-reussites-2046</a>.</p>
      </div>
    </>
  );
}

export function NotFound() {
  usePageTitle('Page introuvable');
  return (
    <>
      <h1>Ce souvenir s’est effacé…</h1>
      <p className="lead">La page demandée n’existe pas (ou pas encore : nous sommes en 2026).</p>
      <Link className="btn btn-primary" to="/">Retour à l’accueil</Link>
    </>
  );
}
