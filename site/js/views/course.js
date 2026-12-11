import { h, clear } from "../ui.js";
import * as content from "../content.js";
import { lessonStatus, STATUS_ICON } from "./common.js";

export async function renderCourse(root) {
  const m = await content.manifest();
  clear(root);
  const page = h("article.course");
  root.append(page);
  page.append(h("h1", "Course map"), h("p.muted", "Lessons are meant to be done in order, but nothing is locked."));
  for (const stg of m.stages) {
    const sec = h("section.panel", { id: `stage-${stg.n}` }, h("h2", `Stage ${stg.n} · ${stg.title}`), h("p.muted", stg.goal));
    const ul = h("ol.lesson-list");
    for (const l of stg.lessons) {
      const st = lessonStatus(l);
      ul.append(h(`li.${st}`, h("a", { href: `#/lesson/${l.id}` },
        h("span.st", STATUS_ICON[st]), " ", l.kind === "project" ? "🛠 " : l.kind === "checkpoint" ? "✅ " : "", l.title,
        h("span.small.muted", ` · ${l.minutes} min`))));
    }
    sec.append(ul);
    page.append(sec);
  }
  const want = location.hash.split("#")[2];
  if (want) document.getElementById(want)?.scrollIntoView();
}
