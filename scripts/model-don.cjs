const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const { parse } = require("yaml");
const { voegSamen } = require("../docs/mijn-services/_model/merge.cjs");
const { validateModel, zoek } = require("../docs/mijn-services/_model/validation.cjs");
const { maakDiagram } = require("../docs/mijn-services/_model/weergave.cjs");

function laadModel(docs) {
  const map = path.join(docs, "_model");
  const bronnen = fs.readdirSync(map).filter((naam) => naam.endsWith(".yaml")).sort();
  const model = voegSamen(...bronnen.map((naam) => parse(fs.readFileSync(path.join(map, naam), "utf8"))));
  validateModel(model);
  return model;
}

function isDraft(data) {
  return data.draft === true || data.publish === false || data.status === "draft";
}

function tekst(waarde) {
  return waarde
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;")
    .replace(/([\\`*_[\]|])/g, "\\$1")
    .replace(/\r?\n/g, " ");
}

function genereerWeergave(model, id, bron, docs) {
  const selectie = zoek(model.begrippen.doorsnedes, id, "weergave");
  const linkNaar = (pagina) => {
    const prefix = "/initiatieven/mijn-services/";
    if (!pagina.startsWith(prefix) || !pagina.endsWith("/") || pagina.includes("..")) {
      throw new Error(`MijnServices-model: ongeldige paginaverwijzing '${pagina}'.`);
    }
    const doel = path.join(docs, pagina.slice(prefix.length), "index.md");
    const inhoud = fs.readFileSync(doel, "utf8");
    if (isDraft(matter(inhoud).data)) {
      throw new Error(`MijnServices-model: link naar draftpagina '${pagina}'.`);
    }
    return path.relative(path.dirname(bron), doel).split(path.sep).join("/");
  };
  for (const begrip of new Set([...selectie.diagram, ...selectie.tabel])) {
    const bouwsteen = Object.values(model.bouwstenen).find((item) => item.kernbegrip === begrip);
    if (bouwsteen?.pagina) linkNaar(bouwsteen.pagina);
  }
  const diagram = maakDiagram(model, id, (pagina) => pagina);
  if (diagram.includes("```")) {
    throw new Error(`MijnServices-model: diagram '${id}' bevat een ongeldig codeblok.`);
  }
  const tabel = selectie.tabel.map((begripId) => {
    const begrip = model.begrippen.definities[begripId];
    const bouwsteen = Object.values(model.bouwstenen).find((item) => item.kernbegrip === begripId);
    const naam = tekst(begrip.naam);
    const cel = bouwsteen?.pagina ? `[${naam}](${linkNaar(bouwsteen.pagina)})` : naam;
    return `| **${cel}** | ${tekst(begrip.definitie)} |`;
  });
  return ["```mermaid", diagram, "```", "", "| Begrip | Definitie |", "| --- | --- |", ...tabel].join("\n");
}

function genereerModelInhoud(inhoud, bron, docs, model) {
  const modelImport = /^import\s+ModelWeergave\s+from\s+['"][^'"]*\\?_model\/ModelWeergave['"]\s*;[^\S\r\n]*\r?\n/gm;
  const heeftImport = modelImport.test(inhoud);
  modelImport.lastIndex = 0;
  let resultaat = inhoud.replace(modelImport, "");
  resultaat = resultaat.replace(/<ModelWeergave\s+weergave="([^"]+)"\s*\/>/g, (_, id) => {
    if (!heeftImport) {
      throw new Error(`MijnServices-model: ModelWeergave zonder import in '${bron}'.`);
    }
    return genereerWeergave(model, id, bron, docs);
  });
  if (/^import\s+.*(?:\\?_model\/|['"]@site\/.*_model\/)/m.test(resultaat) ||
      /<(?:ModelWeergave|ScenarioDoel|ScenarioStap|ScenarioGebruik|UsecaseLink|SchermLink)\b/.test(resultaat)) {
    throw new Error(`MijnServices-model: niet ondersteunde modelweergave in '${bron}'.`);
  }
  return resultaat;
}

module.exports = { laadModel, isDraft, genereerModelInhoud };
