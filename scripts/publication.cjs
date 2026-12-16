const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const { isDraft } = require("./model-don.cjs");

function aanvullendeDrafts(docsDir, isProduction) {
  if (!isProduction) return [];

  const bestanden = [];
  function bezoek(map) {
    for (const entry of fs.readdirSync(map, { withFileTypes: true })) {
      const bestand = path.join(map, entry.name);
      if (entry.isDirectory()) {
        bezoek(bestand);
      } else if (entry.isFile() && /\.mdx?$/.test(entry.name)) {
        const { data } = matter(fs.readFileSync(bestand, "utf8"));
        if (isDraft(data) && data.draft !== true) {
          const relatief = path.relative(docsDir, bestand).split(path.sep).join("/");
          bestanden.push(relatief.replace(/([*?[\]{}()!+@\\])/g, "\\$1"));
        }
      }
    }
  }
  bezoek(path.join(docsDir, "mijn-services"));
  return bestanden;
}

async function sidebarItemsGenerator(args) {
  const items = await args.defaultSidebarItemsGenerator(args);
  if (args.item.dirName !== "mijn-services/bouwstenen") return items;
  return items.filter(
    (item) => item.type !== "doc" || item.id !== "mijn-services/bouwstenen/index",
  );
}

module.exports = { aanvullendeDrafts, sidebarItemsGenerator };
