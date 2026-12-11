// Helpers shared by views: lesson status, exercise index for reviews, next lesson.
import * as store from "../store.js";
import * as content from "../content.js";

export function lessonStatus(l) {
  const s = store.get();
  if (s.lessons[l.id]?.completedAt) return "done";
  const required = l.exercises.filter((e) => !e.optional);
  const passed = required.filter((e) => s.exercises[e.id]?.passed).length;
  if (required.length && passed === required.length) return "done";
  const any = l.exercises.some((e) => s.exercises[e.id]?.passed || s.exercises[e.id]?.failedChecks);
  return any ? "started" : "new";
}

export async function nextLesson() {
  const list = await content.lessonList();
  return list.find((l) => lessonStatus(l) !== "done") || null;
}

/** concept → exercise ids (from passed, non-optional, quick exercises) for review fallback. */
export async function exerciseIndex() {
  const s = store.get();
  const idx = {};
  for (const l of await content.lessonList()) {
    for (const e of l.exercises) {
      if (e.optional || !s.exercises[e.id]?.passed || !["code", "fix", "predict", "mcq"].includes(e.type)) continue;
      for (const c of e.concepts) (idx[c] ||= []).push(e.id);
    }
  }
  return idx;
}

export async function dueCount() {
  const srs = await import("../srs.js");
  return srs.dueConcepts().length + srs.dueRedos().length;
}

export const STATUS_ICON = { done: "✓", started: "◐", new: "○" };
