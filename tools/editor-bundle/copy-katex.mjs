import { cpSync, mkdirSync, rmSync } from "node:fs";
const dest = "../../site/vendor/katex";
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
for (const f of ["katex.min.js", "katex.min.css", "contrib/auto-render.min.js"])
  cpSync(`node_modules/katex/dist/${f}`, `${dest}/${f.replace("contrib/", "")}`);
// fonts: woff2 only (all modern browsers)
mkdirSync(`${dest}/fonts`);
import { readdirSync } from "node:fs";
for (const f of readdirSync("node_modules/katex/dist/fonts").filter(f => f.endsWith(".woff2")))
  cpSync(`node_modules/katex/dist/fonts/${f}`, `${dest}/fonts/${f}`);
