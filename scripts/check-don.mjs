import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import matter from "gray-matter";

const processor = createProcessor();
const codeBestand = /\.(?:[cm]?js|[cm]?ts|jsx|tsx)$/i;

function controleerMarkdown(bestand) {
  let boom;
  try {
    const inhoud = fs.readFileSync(bestand, "utf8");
    const { content } = matter(inhoud);
    const voorloop = inhoud.slice(0, inhoud.length - content.length).replace(/[^\n]/g, "");
    boom = processor.parse(voorloop + content);
  } catch (error) {
    throw new Error(`DON-bundel: kan '${bestand}' niet als MDX lezen: ${error.message}`, { cause: error });
  }

  function bezoek(node) {
    const locatie = `${bestand}:${node.position?.start.line ?? "?"}`;
    if (node.type === "mdxjsEsm") {
      const instructies = node.data?.estree?.body;
      if (!instructies?.length) {
        throw new Error(`DON-bundel: onleesbare MDX-module in ${locatie}`);
      }
      for (const instructie of instructies) {
        if (instructie.type !== "ImportDeclaration") {
          throw new Error(`DON-bundel: uitvoerbare MDX-export in ${locatie}`);
        }
        const bron = instructie.source.value;
        if (typeof bron !== "string" || !/^@(?:site|theme)\/[^\\?#%]+$/.test(bron) ||
            bron.split("/").some((deel) => !deel || deel === "." || deel === "..")) {
          throw new Error(`DON-bundel: niet toegestane import '${bron}' in ${locatie}`);
        }
      }
    }
    if (node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") {
      throw new Error(`DON-bundel: MDX-expressie in ${locatie}`);
    }
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      if (node.name?.toLowerCase() === "script") {
        throw new Error(`DON-bundel: script-element in ${locatie}`);
      }
      if (node.attributes.some((attribute) =>
        attribute.type === "mdxJsxExpressionAttribute" ||
        attribute.value?.type === "mdxJsxAttributeValueExpression")) {
        throw new Error(`DON-bundel: MDX-attribuutexpressie in ${locatie}`);
      }
    }
    for (const kind of node.children ?? []) bezoek(kind);
  }
  bezoek(boom);
}

export function controleerBundel(bundle) {
  const docs = path.join(bundle, "docs", "mijn-services");
  if (!fs.existsSync(docs) || !fs.statSync(docs).isDirectory()) {
    throw new Error(`DON-bundel: documentatiemap ontbreekt: '${docs}'.`);
  }
  let paginas = 0;
  function loop(map) {
    for (const entry of fs.readdirSync(map, { withFileTypes: true })) {
      const bestand = path.join(map, entry.name);
      if (entry.isSymbolicLink()) {
        throw new Error(`DON-bundel: symbolische link niet toegestaan: '${bestand}'.`);
      }
      if (entry.isDirectory()) {
        loop(bestand);
      } else if (entry.isFile()) {
        if (codeBestand.test(entry.name)) {
          throw new Error(`DON-bundel: broncodebestand niet toegestaan: '${bestand}'.`);
        }
        if (/\.mdx?$/i.test(entry.name)) {
          controleerMarkdown(bestand);
          if (bestand.startsWith(`${docs}${path.sep}`)) paginas++;
        }
      } else {
        throw new Error(`DON-bundel: onbekend bestandstype: '${bestand}'.`);
      }
    }
  }
  loop(bundle);
  if (!paginas) throw new Error(`DON-bundel: geen Markdown-pagina's in '${bundle}'.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bundle = path.resolve(process.argv[2] ?? "dist/don");
  controleerBundel(bundle);
  console.log(`✅ DON-bundel gecontroleerd: ${bundle}`);
}
