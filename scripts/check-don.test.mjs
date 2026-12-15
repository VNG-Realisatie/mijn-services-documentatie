import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { controleerBundel } from "./check-don.mjs";

function fixture(t) {
  const bundle = fs.mkdtempSync(path.join(os.tmpdir(), "check-don-"));
  t.after(() => fs.rmSync(bundle, { recursive: true, force: true }));
  const docs = path.join(bundle, "docs/mijn-services");
  fs.mkdirSync(docs, { recursive: true });
  const pagina = path.join(docs, "index.md");
  fs.writeFileSync(pagina, "# Documentatie\n");
  return { bundle, docs, pagina };
}

test("controleert daadwerkelijk de bundel en staat Markdown, Mermaid en goedgekeurde imports toe", (t) => {
  const { bundle, pagina } = fixture(t);
  fs.writeFileSync(pagina, [
    "---", "title: Voorbeeld", "---", "",
    'import DocCardList from "@theme/DocCardList";',
    'import Component from "@site/src/components/Component";',
    "", "<DocCardList />", "",
    "```mermaid", "graph TD", "A --> B", "```", "",
    "```js", 'import voorbeeld from "./voorbeeld";', "```",
  ].join("\n"));
  assert.doesNotThrow(() => controleerBundel(bundle));
  fs.writeFileSync(path.join(bundle, "verboden.TSX"), "export default 1");
  assert.throws(() => controleerBundel(bundle), /broncodebestand.*verboden.TSX/);
});

test("weigert niet-toegestane imports, ook in .md en meerregelig", (t) => {
  const { bundle, pagina } = fixture(t);
  for (const bron of ["./component", "@docusaurus/Link", "react", "@site/../secret", "@theme/%2e%2e/x"]) {
    fs.writeFileSync(pagina, `---\ntitle: Test\n---\n\nimport {\n  component,\n} from "${bron}";\n`);
    assert.throws(() => controleerBundel(bundle), /niet toegestane import.*index\.md:5/);
  }
});

test("weigert MDX-export, expressies en script-elementen", (t) => {
  const { bundle, docs, pagina } = fixture(t);
  fs.unlinkSync(pagina);
  const mdx = path.join(docs, "index.mdx");
  for (const inhoud of [
    "export const x = 1",
    'export {default} from "@theme/DocCardList"',
    'Tekst {import("react")}',
    "{1 + 2}",
    '<Component title={process.env.SECRET} />',
    "<Component {...props} />",
    '<script src="/code.js"></script>',
  ]) {
    fs.writeFileSync(mdx, inhoud);
    assert.throws(() => controleerBundel(bundle), /MDX-export|MDX-expressie|MDX-attribuutexpressie|script-element/);
  }
});

test("weigert symbolische links en ontbrekende of onleesbare documentatie", (t) => {
  const { bundle, docs, pagina } = fixture(t);
  fs.symlinkSync(pagina, path.join(docs, "link.md"));
  assert.throws(() => controleerBundel(bundle), /symbolische link/);
  fs.unlinkSync(path.join(docs, "link.md"));
  fs.writeFileSync(pagina, "<Component prop={");
  assert.throws(() => controleerBundel(bundle), /index\.md.*niet als MDX lezen/);
  fs.unlinkSync(pagina);
  assert.throws(() => controleerBundel(bundle), /geen Markdown-pagina/);
});
