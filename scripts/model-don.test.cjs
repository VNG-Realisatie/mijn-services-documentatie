const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { laadModel, genereerModelInhoud } = require("./model-don.cjs");
const { aanvullendeDrafts, sidebarItemsGenerator } = require("./publication.cjs");
const { maakDiagram } = require("../docs/mijn-services/_model/weergave.cjs");

const root = path.resolve(__dirname, "..");
const docs = path.join(root, "docs/mijn-services");
const model = laadModel(docs);

test("DON-export bevat gegenereerde diagrammen en tabellen zonder broncode", (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mijn-services-don-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.cpSync(docs, path.join(tmp, "docs/mijn-services"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "docs/mijn-services/bouwstenen/verborgen-publicatie.md"), "---\npublish: false\n---\n");
  fs.writeFileSync(path.join(tmp, "docs/mijn-services/bouwstenen/verborgen-status.mdx"), "---\nstatus: draft\n---\n");
  execFileSync(process.execPath, [path.join(root, "scripts/export-don.mjs")], { cwd: tmp });
  const output = path.join(tmp, "dist/don/docs/mijn-services");
  assert.equal(fs.existsSync(path.join(output, "_model")), false);
  assert.equal(fs.existsSync(path.join(output, "scenarios/ontbrekende-informatie-aanleveren.md")), false);
  assert.equal(fs.existsSync(path.join(output, "bouwstenen/verborgen-publicatie.md")), false);
  assert.equal(fs.existsSync(path.join(output, "bouwstenen/verborgen-status.mdx")), false);
  for (const entry of fs.readdirSync(output, { recursive: true })) {
    assert.doesNotMatch(entry, /\.(?:[cm]?js|[cm]?ts|jsx|tsx)$/i);
  }
  for (const id of ["mijn-zaken", "mijn-taken", "mijn-berichten"]) {
    const pagina = fs.readFileSync(path.join(output, "bouwstenen", id, "index.md"), "utf8");
    const selectie = model.begrippen.doorsnedes[id];
    assert.ok(pagina.includes(`\`\`\`mermaid\n${maakDiagram(model, id, (url) => url)}\n\`\`\``));
    assert.ok(pagina.includes("| Begrip | Definitie |\n| --- | --- |"));
    for (const begrip of selectie.tabel) {
      assert.ok(pagina.includes(model.begrippen.definities[begrip].definitie));
    }
    assert.ok(pagina.includes("](index.md)"));
    assert.doesNotMatch(pagina, /ModelWeergave|_model\//);
  }
  const notificaties = fs.readFileSync(path.join(output, "bouwstenen/notificatie-service/index.md"), "utf8");
  assert.doesNotMatch(notificaties, /ModelWeergave|_model\//);
});

test("productie sluit aanvullende draftmarkeringen uit, preview niet", (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mijn-services-publicatie-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const map = path.join(tmp, "mijn-services/bouwstenen");
  fs.mkdirSync(map, { recursive: true });
  fs.writeFileSync(path.join(map, "concept.md"), "---\ndraft: true\n---\n");
  fs.writeFileSync(path.join(map, "verborgen.md"), "---\npublish: false\n---\n");
  fs.writeFileSync(path.join(map, "in[concept].mdx"), "---\nstatus: draft\n---\n");
  fs.writeFileSync(path.join(map, "openbaar.md"), "---\npublish: true\n---\n");

  assert.deepEqual(aanvullendeDrafts(tmp, false), []);
  assert.deepEqual(aanvullendeDrafts(tmp, true).sort(), [
    "mijn-services/bouwstenen/in\\[concept\\].mdx",
    "mijn-services/bouwstenen/verborgen.md",
  ]);
});

test("automatische bouwstenenlijst bevat niet de overzichtspagina zelf", async () => {
  const items = [
    { type: "doc", id: "mijn-services/bouwstenen/index" },
    { type: "doc", id: "mijn-services/bouwstenen/nieuw/index" },
  ];
  const defaultSidebarItemsGenerator = async () => items;
  assert.deepEqual(await sidebarItemsGenerator({
    item: { dirName: "mijn-services/bouwstenen" },
    defaultSidebarItemsGenerator,
  }), [items[1]]);
  assert.deepEqual(await sidebarItemsGenerator({
    item: { dirName: "mijn-services/anders" },
    defaultSidebarItemsGenerator,
  }), items);
});

test("export faalt bij ontbrekende weergaven, draftlinks en niet-ondersteunde componenten", () => {
  const bron = path.join(docs, "bouwstenen/mijn-taken/index.md");
  const invoer = (id) => `import ModelWeergave from '../../_model/ModelWeergave';\n\n<ModelWeergave weergave="${id}" />`;
  assert.throws(() => genereerModelInhoud(invoer("onbekend"), bron, docs, model), /onbekende weergave/);
  const metDraft = structuredClone(model);
  metDraft.bouwstenen["mijn-gesprekken"].pagina = "/initiatieven/mijn-services/bouwstenen/mijn-gesprekken/";
  assert.throws(() => genereerModelInhoud(invoer("mijn-taken"), bron, docs, metDraft), /link naar draftpagina/);
  assert.throws(() => genereerModelInhoud("<ScenarioDoel scenario=\"x\" />", bron, docs, model), /niet ondersteunde modelweergave/);
});

test("modeltekst blijft veilige, leesbare Markdown in tabelcellen", () => {
  const bron = path.join(docs, "bouwstenen/mijn-taken/index.md");
  const speciaal = structuredClone(model);
  speciaal.begrippen.definities.taak.definitie = "A | B < C & {D} * E";
  const invoer = `import ModelWeergave from '../../_model/ModelWeergave';\n<ModelWeergave weergave="mijn-taken" />`;
  const resultaat = genereerModelInhoud(invoer, bron, docs, speciaal);
  assert.ok(resultaat.includes("A \\| B &lt; C &amp; &#123;D&#125; \\* E"));
});
