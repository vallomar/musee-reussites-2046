import type { SlotView } from '../lib/store';

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso)) + ' UTC';

export const fmtLocal = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

export function TrustBadge({ v }: { v: SlotView }) {
  switch (v.status) {
    case 'ok':
      return <span className="trust trust-ok"><span aria-hidden="true">✓</span> Vérifié : aucune anomalie</span>;
    case 'anomalie':
      return <span className="trust trust-anomalie"><span aria-hidden="true">⚠</span> Anomalie détectée, non vérifiée</span>;
    case 'a-verifier':
      return <span className="trust trust-a-verifier"><span aria-hidden="true">⏳</span> À vérifier</span>;
    case 'corrige':
      return <span className="trust trust-corrige"><span aria-hidden="true">✓</span> Corrigé (affichait {v.report.before.free})</span>;
  }
}

export const plural = (n: number, one: string, many: string) => `${n} ${Math.abs(n) > 1 ? many : one}`;
