// Merge rewritten breed content into data/breeds.json.
// Usage: node tools/apply-rewrites.mjs <folder-or-file.json> [...]
// Each JSON file is { "<slug>": { field: value, ... }, ... } or a single { "slug": "...", ...fields }.
// Only the fields present are replaced. Rewritten breeds get edited: true and a fresh lastUpdated.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "data/breeds.json");
const ALLOWED = new Set([
  "history", "personalityDeepDive", "livingWith", "healthCareGuide", "trainingNotes", "dietNotes", "groomingGuide",
  "idealOwnerProfile", "notGoodFor", "commonMisconceptions", "famousQuote", "funFact", "funFacts", "faqs",
  "exerciseNeeds", "groomingFrequency", "commonHealthIssues", "temperamentSummary", "yearRecognized",
  "weightRange", "heightRange", "lifespan", "coatColors", "originCountry", "sizeCategory", "temperamentSummary",
]);

const REQUIRED_NEW = [
  "name", "breedGroup", "originCountry", "yearRecognized", "sizeCategory", "weightRange", "heightRange", "lifespan",
  "coatType", "coatColors", "sheddingLevel", "hypoallergenic", "temperamentSummary", "energyLevel", "trainability",
  "barkingTendency", "goodWithKids", "goodWithDogs", "goodWithCats", "strangerFriendliness", "apartmentSuitable",
  "exerciseNeeds", "groomingFrequency", "commonHealthIssues", "dietNotes", "trainingNotes", "history",
  "personalityDeepDive", "livingWith", "healthCareGuide", "famousQuote", "popularity", "funFacts",
  "commonMisconceptions", "idealOwnerProfile", "notGoodFor", "groomingGuide", "faqs", "akcRecognized",
];
const breeds = JSON.parse(readFileSync(FILE, "utf8"));
const bySlug = new Map(breeds.map((b) => [b.slug, b]));
const files = process.argv.slice(2).flatMap((p) =>
  statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".json")).map((f) => path.join(p, f)) : [p]);
if (!files.length) { console.error("Usage: node tools/apply-rewrites.mjs <folder-or-file.json>"); process.exit(1); }

const now = new Date().toISOString().replace("T", " ").replace("Z", "").slice(0, 23);
let n = 0;
for (const f of files) {
  const json = JSON.parse(readFileSync(f, "utf8"));
  const entries = json.slug ? [[json.slug, json]] : Object.entries(json);
  for (const [slug, fields] of entries) {
    let b = bySlug.get(slug);
    let created = false;
    if (!b && fields.new) {
      // A breed that didn't have a page yet: needs the full set of fields. Uses the placeholder
      // photo until a real one is added (then set "photo" to true or remove it).
      const missing = REQUIRED_NEW.filter((k) => fields[k] === undefined);
      if (missing.length) throw new Error(`${f}: new breed ${slug} is missing ${missing.join(", ")}`);
      b = { slug, photo: false };
      created = true;
      for (const k of REQUIRED_NEW) b[k] = fields[k];
      breeds.push(b);
      bySlug.set(slug, b);
      for (const d of ["public/breeds", "public/breeds/thumbs"]) {
        const target = path.join(ROOT, d, `${slug}.webp`);
        if (!existsSync(target)) copyFileSync(path.join(ROOT, d, "_placeholder.webp"), target);
      }
    }
    if (!b) throw new Error(`${f}: unknown breed slug "${slug}"`);
    for (const [k, v] of Object.entries(fields)) {
      if (k === "slug" || k === "new" || (created && REQUIRED_NEW.includes(k))) continue;
      if (!ALLOWED.has(k)) throw new Error(`${f}: ${slug}: field "${k}" is not editable`);
      if (k === "faqs" && !(Array.isArray(v) && v.every((q) => q.question && q.answer))) throw new Error(`${slug}: bad faqs`);
      if (k === "funFacts" && !(Array.isArray(v) && v.length >= 3)) throw new Error(`${slug}: need 3+ funFacts`);
      b[k] = v;
    }
    b.edited = true;
    b.lastUpdated = now;
    n++;
  }
}
writeFileSync(FILE, JSON.stringify(breeds, null, 1) + "\n");
console.log(`Updated ${n} breed(s). ${breeds.filter((b) => b.edited).length}/${breeds.length} rewritten in total.`);
