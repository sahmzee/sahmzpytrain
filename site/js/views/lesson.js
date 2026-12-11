import { h, clear, renderMath, toast } from "../ui.js";
import * as store from "../store.js";
import * as srs from "../srs.js";
import * as content from "../content.js";
import { renderExercise, wireRunnableBlocks } from "../exercise.js";
import { exerciseIndex, lessonStatus } from "./common.js";

export async function renderLesson(root, lessonId, runner) {
  let lesson;
  try { lesson = await content.lesson(lessonId); }
  catch { clear(root).append(h("div.panel", h("h2", "Lesson not found"), h("p", `There's no lesson called ${lessonId} yet.`), h("a.btn", { href: "#/course" }, "See all lessons"))); return; }
  const list = await content.lessonList();
  const idx = list.findIndex((l) => l.id === lessonId);
  const meta = list[idx];
  const prev = list[idx - 1], next = list[idx + 1];

  clear(root);
  const page = h("article.lesson");
  root.append(page);
  const kindLabel = { project: "Mini-project", checkpoint: "Checkpoint", lesson: "Lesson" }[lesson.kind] || "Lesson";
  page.append(h("header.lesson-head",
    h("div.crumbs", h("a", { href: "#/course" }, `Stage ${meta.stage} · ${meta.stageTitle}`)),
    h("h1", lesson.title),
    h("div.muted.small", `${kindLabel} · about ${lesson.minutes} min · ${lesson.blocks.filter((b) => b.kind === "exercise").length} exercises`)));

  // ---------- warm-up from the review queue
  if (lesson.kind !== "checkpoint") {
    const cards = (await content.reviews()).cards;
    const queue = srs.buildQueue({ cards, exerciseIndex: await exerciseIndex(), max: 2 })
      .filter((it) => !(it.exerciseId || "").startsWith(lessonId));
    if (queue.length) {
      const warm = h("section.warmup",
        h("div.warmup-head", h("h2", "🔁 Warm-up"), h("span.muted.small", `${queue.length} quick review${queue.length > 1 ? "s" : ""} of earlier ideas`),
          h("button.btn.ghost.small", { onclick: () => warm.remove() }, "Skip")));
      page.append(warm);
      for (const it of queue) warm.append(await reviewItemCard(it, runner));
    }
  }

  // ---------- content blocks
  let n = 0;
  for (const b of lesson.blocks) {
    if (b.kind === "html") {
      page.append(h("div.prose", { html: b.html }));
    } else {
      const ex = lesson.exercises[b.id];
      n++;
      page.append(renderExercise(ex, { runner, mode: "lesson", number: n, onSolved: () => checkComplete() }));
    }
  }
  const footer = h("footer.lesson-foot");
  page.append(footer);
  renderFooter();
  renderMath(page);
  wireRunnableBlocks(page, runner);
  if (location.hash.includes("#ex-")) document.getElementById(location.hash.split("#").pop())?.scrollIntoView();
  else window.scrollTo(0, 0);

  function checkComplete() {
    const s = store.get();
    const required = Object.values(lesson.exercises).filter((e) => !e.optional);
    if (required.every((e) => s.exercises[e.id]?.passed) && !s.lessons[lessonId]?.completedAt) {
      s.lessons[lessonId] = { completedAt: store.today() };
      store.save(true);
      toast(`Lesson complete: ${lesson.title} 🎉`, "success", 5000);
    }
    renderFooter();
  }

  function renderFooter() {
    clear(footer);
    const s = store.get();
    const ex = Object.values(lesson.exercises);
    const req = ex.filter((e) => !e.optional);
    const done = req.filter((e) => s.exercises[e.id]?.passed).length;
    const complete = lessonStatus({ id: lessonId, exercises: ex }) === "done";
    footer.append(h(`div.complete-box.${complete ? "done" : "todo"}`,
      complete ? h("div", h("b", "✓ Lesson complete."), " Concepts from this lesson will come back in your reviews.")
        : h("div", `${done} of ${req.length} required exercises done`, ex.length > req.length ? " (★ stretch exercises are optional)." : ".")));
    footer.append(h("nav.prevnext",
      prev ? h("a.btn", { href: `#/lesson/${prev.id}` }, `← ${prev.title}`) : h("span"),
      next ? h(`a.btn${complete ? ".primary" : ""}`, { href: `#/lesson/${next.id}` }, `${next.title} →`) : h("a.btn", { href: "#/" }, "Dashboard")));
  }
}

/** A review queue item rendered as an exercise card. */
export async function reviewItemCard(it, runner, onSolved) {
  let ex;
  let mode = "review";
  let cardId;
  if (it.kind === "card") { ex = it.card; cardId = it.card.id; }
  else { ex = (await content.exercise(it.exerciseId)).ex; if (it.kind === "redo") mode = "redo"; }
  if (!ex) return h("div");
  const el = renderExercise(ex, { runner, mode, cardId, onSolved });
  if (mode === "redo") el.prepend(h("div.redo-note", "↺ Redo: you saw the solution to this one earlier. Solve it from scratch now."));
  else if (it.kind === "exercise") el.prepend(h("div.redo-note", "↺ From an earlier lesson"));
  return el;
}
