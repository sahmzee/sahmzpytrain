import { h, clear, toast, confirmDialog, plural, fmtDate } from "../ui.js";
import * as store from "../store.js";
import * as srs from "../srs.js";
import * as content from "../content.js";
import { lessonStatus, nextLesson, STATUS_ICON } from "./common.js";

export async function renderDashboard(root) {
  const m = await content.manifest();
  const list = await content.lessonList();
  const s = store.get();
  const st = store.streak();
  const next = await nextLesson();
  const due = srs.dueConcepts();
  const redos = srs.dueRedos();
  const doneLessons = list.filter((l) => lessonStatus(l) === "done").length;
  const passedEx = Object.values(s.exercises).filter((e) => e.passed).length;
  const learned = Object.keys(s.concepts).length;

  clear(root);
  const hero = h("section.hero",
    h("div.hero-main",
      h("p.kicker", st.today ? "Nice, you've studied today." : st.current ? `Keep your ${st.current}-day streak alive today.` : "Welcome back."),
      next ? h("div",
        h("h1", next.title),
        h("p.muted", `Stage ${next.stage} · ${next.stageTitle} · about ${next.minutes} min`),
        h("a.btn.primary.big", { href: `#/lesson/${next.id}` }, lessonStatus(next) === "started" ? "Continue lesson →" : "Start lesson →"))
        : h("div", h("h1", "Course complete! 🎉"), h("p", "You've finished every lesson. Keep your reviews going."))),
    h("div.hero-side",
      h("a.review-tile", { href: "#/review", class: due.length + redos.length ? "due" : "" },
        h("div.big-num", String(Math.min(due.length + redos.length, 99))),
        h("div", due.length + redos.length ? "reviews due" : "nothing to review"),
        h("div.small.muted", due.length + redos.length ? "≈ 5 minutes" : nextReviewText(s)))));
  root.append(hero);

  root.append(h("section.stats",
    stat(`${st.current}`, "day streak", `best ${st.best}`),
    stat(`${doneLessons}/${list.length}`, "lessons done", ""),
    stat(`${passedEx}`, "exercises solved", ""),
    stat(`${learned}`, "concepts learned", `${Object.keys(m.concepts).length} in the course`)));

  root.append(h("section.panel", h("h2", "Activity"), heatmap(s.activity)));

  const stages = h("div.stage-list");
  for (const stg of m.stages) {
    const ls = list.filter((l) => l.stage === stg.n);
    const done = ls.filter((l) => lessonStatus(l) === "done").length;
    const pct = ls.length ? Math.round((100 * done) / ls.length) : 0;
    stages.append(h("a.stage-row", { href: `#/course#stage-${stg.n}` },
      h("div.stage-name", `${stg.n}. ${stg.title}`),
      h("div.bar", h("div.fill", { style: { width: pct + "%" } })),
      h("div.small.muted", `${done}/${ls.length}`)));
  }
  const future = 13 - m.stages.length;
  if (future > 0) stages.append(h("p.small.muted", `${future} more stages are on the way (see CURRICULUM.md).`));
  root.append(h("section.panel", h("h2", "Course progress"), stages));

  const weak = srs.weakConcepts();
  const allRedos = s.redos;
  if (weak.length || allRedos.length) {
    const p = h("section.panel", h("h2", "Needs attention"));
    if (weak.length) p.append(h("p", "Concepts you've found tricky (they'll come back in reviews more often): "),
      h("div.chips", weak.map((c) => h("span.chip", m.concepts[c]?.name || c))));
    if (allRedos.length) p.append(h("p", "Redos queued (exercises where you looked at the solution):"),
      h("ul", allRedos.map((r) => h("li", h("code", r.exercise), ` · due ${fmtDate(r.due)}`))));
    root.append(p);
  }

  root.append(h("section.panel",
    h("h2", "Backup"),
    h("p.muted.small", "Your progress is saved in this browser only. Download a backup now and then."),
    h("div.row",
      h("button.btn", { onclick: exportBackup }, "⬇ Download backup"),
      h("label.btn", "⬆ Restore backup", h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: importBackup })),
      h("span.spacer"),
      h("button.btn.ghost.small.danger-text", { onclick: resetProgress }, "Reset all progress"))));

  function stat(num, label, sub) {
    return h("div.stat", h("div.big-num", num), h("div", label), sub ? h("div.small.muted", sub) : null);
  }
}

function nextReviewText(s) {
  const dues = Object.values(s.concepts).map((c) => c.due).sort();
  return dues.length ? `next: ${fmtDate(dues[0])}` : "finish a lesson to start";
}

function heatmap(activity) {
  const weeks = 18;
  const grid = h("div.heatmap", { role: "img", "aria-label": "Study activity over the last 18 weeks" });
  // columns are weeks starting on Monday; the last column contains today
  const first = new Date();
  first.setDate(first.getDate() - ((first.getDay() + 6) % 7) - (weeks - 1) * 7);
  const t = store.today();
  for (let w = 0; w < weeks; w++) {
    const col = h("div.hm-col");
    for (let d = 0; d < 7; d++) {
      const day = new Date(first);
      day.setDate(first.getDate() + w * 7 + d);
      const iso = store.localISO(day);
      const a = activity[iso];
      const n = a ? (a.exercises || 0) + (a.reviews || 0) : 0;
      const lvl = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
      col.append(h(`div.hm-cell.l${lvl}`, { title: `${iso}: ${n} item${n === 1 ? "" : "s"}`, class: iso > t ? "future" : "" }));
    }
    grid.append(col);
  }
  return h("div.heatmap-wrap", grid, h("div.small.muted", "Each square is a day; darker = more exercises and reviews."));
}

function exportBackup() {
  const blob = new Blob([store.exportJSON()], { type: "application/json" });
  const a = h("a", { href: URL.createObjectURL(blob), download: `zero-to-market-maker-backup-${store.today()}.json` });
  document.body.append(a); a.click(); a.remove();
}

async function importBackup(e) {
  const file = e.target.files[0];
  if (!file) return;
  const ok = await confirmDialog({ title: "Restore this backup?", body: "<p>Your current progress in this browser will be replaced.</p>", ok: "Restore", danger: true });
  if (!ok) return;
  try { store.importJSON(await file.text()); toast("Backup restored", "success"); location.reload(); }
  catch (err) { toast(err.message, "error"); }
}

async function resetProgress() {
  const ok = await confirmDialog({ title: "Reset ALL progress?", body: "<p>This deletes every completed exercise, your streak and review schedule. Download a backup first if unsure.</p>", ok: "Delete everything", danger: true });
  if (ok) { store.resetAll(); location.reload(); }
}

export { STATUS_ICON, plural };
