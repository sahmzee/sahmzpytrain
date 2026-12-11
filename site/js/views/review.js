import { h, clear, renderMath, fmtDate } from "../ui.js";
import * as store from "../store.js";
import * as srs from "../srs.js";
import * as content from "../content.js";
import { exerciseIndex } from "./common.js";
import { reviewItemCard } from "./lesson.js";

export async function renderReview(root, runner) {
  const cards = (await content.reviews()).cards;
  const queue = srs.buildQueue({ cards, exerciseIndex: await exerciseIndex(), max: 8 });
  clear(root);
  const page = h("article.lesson");
  root.append(page);
  page.append(h("header.lesson-head", h("h1", "Daily review"),
    h("p.muted", "Short exercises on ideas that are due for review. Getting them right first time pushes the next review further away.")));
  if (!queue.length) {
    const dues = Object.values(store.get().concepts).map((c) => c.due).sort();
    page.append(h("div.panel.center", h("h2", "Nothing due 🎉"),
      h("p", dues.length ? `Your next review is on ${fmtDate(dues[0])}.` : "Complete some lessons first: their ideas will start appearing here."),
      h("a.btn.primary", { href: "#/" }, "Back to the dashboard")));
    return;
  }
  let solved = 0;
  const progress = h("div.review-progress");
  const update = () => { progress.textContent = `${solved} of ${queue.length} done`; if (solved === queue.length) progress.textContent += " · All done for today! 🎉"; };
  page.append(progress);
  update();
  for (const it of queue) page.append(await reviewItemCard(it, runner, () => { solved++; update(); }));
  renderMath(page);
}
