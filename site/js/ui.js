// Tiny DOM helpers shared by all views.

/** h("div.card#main", {onclick, title, ...}, ...children) */
export function h(spec, attrs = {}, ...children) {
  if (attrs === null || typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs)) {
    children.unshift(attrs);
    attrs = {};
  }
  const [, tag = "div", rest = ""] = spec.match(/^([a-z0-9]*)(.*)$/i);
  const el = document.createElement(tag || "div");
  for (const part of rest.match(/[.#][^.#]+/g) || []) {
    if (part[0] === ".") el.classList.add(part.slice(1));
    else el.id = part.slice(1);
  }
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "html") el.innerHTML = v;
    else if (k === "class") el.className += " " + v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Plain text with `code` spans → safe HTML. Used for feedback messages from the harness. */
export function inlineCode(s) {
  return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");
}

/** Render KaTeX for .math elements produced by the content build. */
export function renderMath(root) {
  if (!window.katex) return;
  root.querySelectorAll(".math:not([data-done])").forEach((el) => {
    try {
      window.katex.render(el.textContent, el, {
        displayMode: el.classList.contains("block"), throwOnError: false,
      });
    } catch { /* leave raw */ }
    el.setAttribute("data-done", "");
  });
}

export function toast(msg, kind = "info", ms = 3500) {
  let box = document.getElementById("toasts");
  if (!box) { box = h("div#toasts"); document.body.append(box); }
  const t = h(`div.toast.${kind}`, { role: "status" }, msg);
  box.append(t);
  setTimeout(() => t.classList.add("out"), ms);
  setTimeout(() => t.remove(), ms + 400);
}

/** A promise-based confirm dialog. Resolves true/false. */
export function confirmDialog({ title, body, ok = "OK", cancel = "Cancel", danger = false }) {
  return new Promise((resolve) => {
    const dlg = h("dialog.modal",
      h("h3", title),
      h("div.modal-body", { html: body }),
      h("div.modal-actions",
        h("button.btn", { onclick: () => close(false) }, cancel),
        h(`button.btn.${danger ? "danger" : "primary"}`, { onclick: () => close(true) }, ok)));
    function close(v) { dlg.close(); dlg.remove(); resolve(v); }
    dlg.addEventListener("cancel", () => close(false));
    document.body.append(dlg);
    dlg.showModal();
  });
}

export function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function plural(n, word, pl = word + "s") { return `${n} ${n === 1 ? word : pl}`; }
