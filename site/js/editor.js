// CodeMirror 6 wrapper: Python highlighting, light/dark theme, Run/Check/Stop shortcuts.
import {
  EditorState, Compartment, EditorView, keymap, lineNumbers, highlightActiveLine,
  highlightActiveLineGutter, drawSelection, highlightSpecialChars, placeholder,
  defaultKeymap, history, historyKeymap, indentWithTab, indentOnInput, bracketMatching,
  syntaxHighlighting, HighlightStyle, indentUnit, closeBrackets, closeBracketsKeymap,
  searchKeymap, highlightSelectionMatches, python, oneDark, tags, Decoration,
} from "../vendor/codemirror/codemirror.bundle.js";

const themeCompartment = new Compartment();
const editors = new Set();

const lightHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: "#7c3aed", fontWeight: "500" },
  { tag: [tags.string, tags.special(tags.string)], color: "#15803d" },
  { tag: [tags.number, tags.bool, tags.null], color: "#b45309" },
  { tag: tags.comment, color: "#78716c", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "#1d4ed8" },
  { tag: [tags.definition(tags.variableName), tags.definition(tags.function(tags.variableName))], color: "#0f766e" },
  { tag: tags.className, color: "#a21caf" },
  { tag: tags.operator, color: "#be123c" },
  { tag: tags.self, color: "#a21caf", fontStyle: "italic" },
]);

const baseTheme = EditorView.theme({
  "&": { fontSize: "14.5px", border: "1px solid var(--border)", borderRadius: "8px", background: "var(--code-bg)" },
  "&.cm-focused": { outline: "2px solid var(--accent-soft)" },
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.55", maxHeight: "60vh", minHeight: "7.5em", overflow: "auto" },
  ".cm-content": { padding: "8px 0" },
  ".cm-gutters": { background: "transparent", border: "none", color: "var(--muted)" },
  ".cm-errorLine": { background: "var(--danger-soft)" },
});

function themeFor(dark) {
  return dark ? [oneDark] : [syntaxHighlighting(lightHighlight)];
}

export function isDark() { return document.documentElement.dataset.theme === "dark"; }

export function setAllThemes() {
  for (const ed of editors) ed.view.dispatch({ effects: themeCompartment.reconfigure(themeFor(isDark())) });
}

/**
 * createEditor(parent, {doc, onChange, onRun, onCheck, onStop, readOnly, placeholderText})
 * returns {view, getValue, setValue, focus, markErrorLine(line|null), destroy}
 */
export function createEditor(parent, opts = {}) {
  const keys = [
    { key: "Mod-Enter", run: () => { opts.onRun?.(); return true; } },
    { key: "Shift-Enter", run: () => { opts.onCheck?.(); return true; } },
    { key: "Escape", run: () => { opts.onStop?.(); return false; } },
  ];
  const errorLine = new Compartment();
  const extensions = [
    lineNumbers(), highlightActiveLineGutter(), highlightSpecialChars(), history(), drawSelection(),
    indentOnInput(), bracketMatching(), closeBrackets(), highlightActiveLine(), highlightSelectionMatches(),
    indentUnit.of("    "), EditorState.tabSize.of(4),
    keymap.of([...keys, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, indentWithTab]),
    python(), baseTheme, themeCompartment.of(themeFor(isDark())), errorLine.of([]),
    EditorView.updateListener.of((u) => { if (u.docChanged) opts.onChange?.(u.state.doc.toString()); }),
    EditorView.contentAttributes.of({ "aria-label": opts.label || "Code editor" }),
  ];
  if (opts.placeholderText) extensions.push(placeholder(opts.placeholderText));
  if (opts.readOnly) extensions.push(EditorState.readOnly.of(true), EditorView.editable.of(false));
  const view = new EditorView({ state: EditorState.create({ doc: opts.doc || "", extensions }), parent });
  const ed = {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (text) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }),
    focus: () => view.focus(),
    markErrorLine(line) {
      if (!line || line > view.state.doc.lines) { view.dispatch({ effects: errorLine.reconfigure([]) }); return; }
      const from = view.state.doc.line(line).from;
      view.dispatch({
        effects: [
          errorLine.reconfigure(EditorView.decorations.of(Decoration.set([Decoration.line({ class: "cm-errorLine" }).range(from)]))),
          EditorView.scrollIntoView(from, { y: "nearest" }),
        ],
      });
    },
    destroy() { editors.delete(ed); view.destroy(); },
  };
  editors.add(ed);
  return ed;
}

