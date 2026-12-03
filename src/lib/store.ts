import { useSyncExternalStore } from 'react';
import type { Reservation } from './detective';
import { runCheck, type CheckReport } from './detective';
import { seedReservations, slots, type Slot } from '../data/slots';

export type DecisionStatus = 'corrige' | 'a-verifier';

export interface Decision {
  id: string;
  slotId: string;
  anomalyKeys: string[];
  status: DecisionStatus;
  reason: string;
  decidedBy: string;
  at: string; // ISO
  before: number;
  after: number;
}

export type Lang = 'fr' | 'en' | 'ar';

export interface Settings {
  textScale: 1 | 1.15 | 1.3;
  contrast: boolean;
  reduceMotion: boolean;
  lang: Lang;
}

interface State {
  bookings: Reservation[];
  decisions: Decision[];
  settings: Settings;
}

const KEY = 'musee-2046:v1';
const defaultSettings: Settings = { textScale: 1, contrast: false, reduceMotion: false, lang: 'fr' };

function safeLoad(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        bookings: Array.isArray(p.bookings) ? p.bookings : [],
        decisions: Array.isArray(p.decisions) ? p.decisions : [],
        settings: { ...defaultSettings, ...(p.settings ?? {}) },
      };
    }
  } catch {
    /* stockage indisponible : on reste en mémoire */
  }
  return { bookings: [], decisions: [], settings: defaultSettings };
}

let state: State = typeof window === 'undefined' ? { bookings: [], decisions: [], settings: defaultSettings } : safeLoad();
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
}

export const actions = {
  addBooking(slotId: string, visitor: string, places: number): Reservation {
    const n = state.bookings.length + 1;
    const res: Reservation = {
      row: `V${String(n).padStart(2, '0')}`,
      id: `R-${9000 + n}`,
      slotId,
      visitor: visitor.trim() || 'Visiteur',
      places,
      createdAt: new Date().toISOString(),
    };
    set({ bookings: [...state.bookings, res] });
    return res;
  },
  decide(d: Omit<Decision, 'id' | 'at'>) {
    const decision: Decision = { ...d, id: `D-${String(state.decisions.length + 1).padStart(3, '0')}`, at: new Date().toISOString() };
    set({ decisions: [...state.decisions, decision] });
    return decision;
  },
  resetDemo() {
    set({ bookings: [], decisions: [] });
  },
  setSettings(s: Partial<Settings>) {
    set({ settings: { ...state.settings, ...s } });
  },
};

export function reservationsForSlot(slotId: string, bookings: Reservation[]) {
  return [...seedReservations, ...bookings].filter((r) => r.slotId === slotId);
}

export type TrustStatus = 'ok' | 'anomalie' | 'corrige' | 'a-verifier';

export interface SlotView {
  slot: Slot;
  reservations: Reservation[];
  report: CheckReport;
  decision?: Decision;
  status: TrustStatus;
  /** nombre affiché à l'utilisateur, selon la décision prise */
  displayedFree: number;
}

const sameKeys = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

export function slotView(slot: Slot, bookings: Reservation[], decisions: Decision[]): SlotView {
  const reservations = reservationsForSlot(slot.id, bookings);
  const report = runCheck(slot.capacity, reservations);
  const keys = report.anomalies.map((a) => a.key);
  const decision = [...decisions].reverse().find((d) => d.slotId === slot.id && sameKeys(d.anomalyKeys, keys));
  let status: TrustStatus = 'ok';
  if (report.anomalies.length) status = decision ? decision.status : 'anomalie';
  const displayedFree = status === 'corrige' ? report.after.free : report.before.free;
  return { slot, reservations, report, decision, status, displayedFree };
}

export const allSlots = slots;
