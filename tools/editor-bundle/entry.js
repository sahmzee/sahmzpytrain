// Everything the site needs from CodeMirror 6, re-exported from one local ES module.
export { EditorState, Compartment } from "@codemirror/state";
export { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter,
         drawSelection, dropCursor, rectangularSelection, highlightSpecialChars, placeholder, Decoration } from "@codemirror/view";
export { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
export { indentOnInput, bracketMatching, foldGutter, foldKeymap, syntaxHighlighting,
         defaultHighlightStyle, HighlightStyle, indentUnit } from "@codemirror/language";
export { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from "@codemirror/autocomplete";
export { searchKeymap, highlightSelectionMatches } from "@codemirror/search";
export { python } from "@codemirror/lang-python";
export { oneDark } from "@codemirror/theme-one-dark";
export { tags } from "@lezer/highlight";
