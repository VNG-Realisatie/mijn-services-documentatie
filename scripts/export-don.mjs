import fs from "fs-extra";
import path from "path";
import matter from "gray-matter";
import modelDon from "./model-don.cjs";
import { controleerBundel } from "./check-don.mjs";

const { laadModel, isDraft, genereerModelInhoud } = modelDon;

const ROOT_DIR = process.cwd();
const DIST_DON = path.join(ROOT_DIR, "dist", "don");

const SOURCE_DOCS = path.join(ROOT_DIR, "docs", "mijn-services");
const TARGET_DOCS = path.join(DIST_DON, "docs", "mijn-services");

const SOURCE_IMG = path.join(ROOT_DIR, "static", "img", "mijn-services");
const TARGET_IMG = path.join(DIST_DON, "static", "img", "mijn-services");
const model = laadModel(SOURCE_DOCS);

console.log("🚀 Start preparing DON delivery bundle...");

// 1. Clean dist/don
fs.emptyDirSync(DIST_DON);

// 2. Copy static images
if (fs.existsSync(SOURCE_IMG)) {
  fs.copySync(SOURCE_IMG, TARGET_IMG);
  console.log("✅ Static images copied to dist/don/static/img/mijn-services");
}

// 3. Filter and copy markdown files from docs/mijn-services
function copyNonDrafts(srcDir, destDir) {
  fs.ensureDirSync(destDir);
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      if (srcPath === path.join(SOURCE_DOCS, "_model")) continue;
      copyNonDrafts(srcPath, destPath);
      // Clean up empty directories if all files inside were drafts
      if (fs.readdirSync(destPath).length === 0) {
        fs.rmdirSync(destPath);
      }
    } else if (entry.name.endsWith(".md") || entry.name.endsWith(".mdx")) {
      const content = fs.readFileSync(srcPath, "utf-8");
      try {
        const parsed = matter(content);
        if (isDraft(parsed.data)) {
          console.log(
            `⏩ Skipping draft: ${path.relative(SOURCE_DOCS, srcPath)}`,
          );
          continue;
        }
      } catch (err) {
        console.warn(
          `⚠️ Warning: could not parse frontmatter in ${srcPath}:`,
          err.message,
        );
      }
      fs.writeFileSync(destPath, genereerModelInhoud(content, srcPath, SOURCE_DOCS, model));
    } else if (/\.(?:[cm]?js|[cm]?ts|jsx|tsx)$/i.test(entry.name)) {
      console.log(`⏩ Skipping source code: ${path.relative(SOURCE_DOCS, srcPath)}`);
    } else {
      // JSON, YAML, SVG, etc. inside docs
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyNonDrafts(SOURCE_DOCS, TARGET_DOCS);
console.log("✅ Filtered documentation copied to dist/don/docs/mijn-services");

if (process.env.SOURCE_COMMIT) {
  fs.writeJsonSync(
    path.join(DIST_DON, "source.json"),
    { commit: process.env.SOURCE_COMMIT },
    { spaces: 2 },
  );
  console.log("✅ Source commit metadata written to dist/don/source.json");
}

controleerBundel(DIST_DON);
console.log("✅ DON delivery bundle validated");
console.log("🎉 DON delivery bundle ready in dist/don!");
