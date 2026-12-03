import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import type { Exhibit } from '../data/exhibits';
import { roomById } from '../data/rooms';

export function RealBadge({ real }: { real: boolean }) {
  return real ? (
    <span className="badge badge-real">
      <span aria-hidden="true">✔</span> Fait réel
    </span>
  ) : (
    <span className="badge badge-future">
      <span aria-hidden="true">✦</span> Souvenir du futur
    </span>
  );
}

export default function ExhibitCard({ e, headingLevel = 3 }: { e: Exhibit; headingLevel?: 2 | 3 }) {
  const room = roomById(e.room)!;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card" style={{ '--room': room.color } as CSSProperties}>
      <div className="emoji" aria-hidden="true">{e.emoji}</div>
      <p className="meta" style={{ marginTop: 0 }}>
        <strong style={{ color: room.color }}>{e.year}</strong> · {room.name}
      </p>
      <H style={{ fontSize: '1.2rem', margin: 0 }}>
        <Link to={`/oeuvres/${e.id}`}>{e.title}</Link>
      </H>
      <p>{e.description.length > 140 ? e.description.slice(0, e.description.lastIndexOf(' ', 135)) + '…' : e.description}</p>
      <div className="meta">
        <RealBadge real={e.real} /> <span>{e.country}</span>
      </div>
    </article>
  );
}
