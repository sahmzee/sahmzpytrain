// Spaced repetition: Leitner boxes per concept. See ARCHITECTURE.md "Spaced-repetition scheduler".
import * as store from "./store.js";

export const INTERVALS = [1, 3, 7, 14, 30, 60];

/** grade: "clean" | "helped" | "solution" | "failed" */
export function record(conceptIds, grade) {
  const s = store.get();
  const t = store.today();
  for (const id of new Set(conceptIds)) {
    let c = s.concepts[id];
    if (!c) {
      s.concepts[id] = { box: 0, due: store.addDays(t, 1), lapses: grade === "solution" || grade === "failed" ? 1 : 0, seen: 1, last: t, t: Date.now() };
      continue;
    }
    c.seen++;
    c.last = t;
    c.t = Date.now();
    if (grade === "solution" || grade === "failed") {
      c.box = 0; c.lapses++; c.due = store.addDays(t, 1);
    } else if (c.due <= t) {
      if (grade === "clean") c.box = Math.min(c.box + 1, INTERVALS.length - 1);
      c.due = store.addDays(t, grade === "clean" ? INTERVALS[c.box] : 1);
    }
  }
  store.save();
}

export function dueConcepts() {
  const s = store.get();
  const t = store.today();
  return Object.entries(s.concepts)
    .filter(([, c]) => c.due <= t)
    .sort(([, a], [, b]) => (a.due < b.due ? -1 : a.due > b.due ? 1 : b.lapses - a.lapses))
    .map(([id]) => id);
}

export function weakConcepts() {
  return Object.entries(store.get().concepts)
    .filter(([, c]) => c.lapses >= 2 || (c.box <= 0 && c.seen >= 3))
    .map(([id]) => id);
}

export function dueRedos() {
  const t = store.today();
  return store.get().redos.filter((r) => !r.done && r.due <= t);
}

export function queueRedo(exerciseId) {
  const s = store.get();
  const due = store.addDays(store.today(), 2);
  const r = s.redos.find((x) => x.exercise === exerciseId);
  if (!r) s.redos.push({ exercise: exerciseId, due, at: Date.now(), done: false });
  else if (r.done) Object.assign(r, { due, at: Date.now(), done: false });
  store.save(true);
}

export function clearRedo(exerciseId) {
  const s = store.get();
  const r = s.redos.find((x) => x.exercise === exerciseId);
  if (r) Object.assign(r, { done: true, at: Date.now() });
  store.save(true);
}

/**
 * Build a review queue: due redos first, then one item per due concept (an item can cover
 * several). Items: {kind:"card", card} | {kind:"redo", exerciseId} | {kind:"exercise", exerciseId}.
 * `cards` is the review bank; `exerciseIndex` maps concept → [exercise ids of completed lessons].
 */
export function buildQueue({ cards, exerciseIndex, max = 8 }) {
  const s = store.get();
  const t = store.today();
  const items = [];
  for (const r of dueRedos()) { if (items.length < max) items.push({ kind: "redo", exerciseId: r.exercise }); }
  const covered = new Set();
  const usedCards = new Set();
  for (const concept of dueConcepts()) {
    if (items.length >= max) break;
    if (covered.has(concept)) continue;
    const candidates = cards
      .filter((c) => c.concepts.includes(concept) && !usedCards.has(c.id))
      // only cards whose every concept has been met in a lesson already
      .filter((c) => c.concepts.every((k) => s.concepts[k]))
      .filter((c) => !s.cardsSeen[c.id] || store.daysBetween(s.cardsSeen[c.id], t) >= 2)
      .sort((a, b) => (s.cardsSeen[a.id] || "") < (s.cardsSeen[b.id] || "") ? -1 : 1);
    if (candidates.length) {
      const card = candidates[0];
      usedCards.add(card.id);
      card.concepts.forEach((c) => covered.add(c));
      items.push({ kind: "card", card, concept });
      continue;
    }
    const exIds = (exerciseIndex[concept] || []).filter((id) => !items.some((i) => i.exerciseId === id));
    if (exIds.length) {
      items.push({ kind: "exercise", exerciseId: exIds[Math.floor(Math.random() * exIds.length)], concept });
      covered.add(concept);
    }
  }
  return items;
}
