import { aAn } from "./html.mjs";
// The affiliate shop: categories, retailer links and breed-to-gear matching.
// Affiliate IDs live in data/affiliates.json; nothing here needs editing when you join a program.
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, products } from "./data.mjs";

const aff = JSON.parse(readFileSync(path.join(ROOT, "data/affiliates.json"), "utf8"));
export const AMAZON_TAG = (aff.amazon?.tag || "").trim();
// Amazon Associates requires this statement wherever we link to Amazon (shown only once a tag is set).
export const AMAZON_DISCLOSURE = AMAZON_TAG ? "As an Amazon Associate we earn from qualifying purchases." : "";
const CHEWY_BASE = (aff.chewy?.linkBase || "").trim();
export const HAS_AFFILIATE = Boolean(AMAZON_TAG || CHEWY_BASE);

// When the product list was last reviewed by hand.
export const SHOP_REVIEWED = "November 2026";

export const SHOP_CATEGORIES = [
  { slug: "food", name: "Dog Food", icon: "bag", img: "food",
    intro: "Most healthy adult dogs do well on any complete and balanced food that meets AAFCO standards. The bigger questions are whether the company employs veterinary nutritionists, whether it runs feeding trials, and whether the food suits your dog's life stage and size. Large-breed puppies need a large-breed puppy formula. Small breeds need smaller kibble. Change foods gradually over about a week, and ask your vet before switching if your dog has a health condition." },
  { slug: "treats-chews", name: "Treats & Chews", icon: "heart", img: "food",
    intro: "Treats should make up no more than about 10 percent of your dog's daily calories, so for training, small and soft beats big and crunchy. For chews, a good rule is that you should be able to dent the chew with your thumbnail. Very hard chews such as antlers and bones can crack teeth. Supervise chewing, and take away anything small enough to swallow whole." },
  { slug: "toys", name: "Toys & Enrichment", icon: "sparkles", img: "toys",
    intro: "Toys do two jobs: they burn off physical energy and they give your dog's brain work to do. A dog that is bored is usually the one chewing your furniture. Food puzzles, lick mats and snuffle mats work the nose and brain, while balls and tug toys handle the physical side. Swap toys out every week or so to keep them interesting, and replace any toy once it starts coming apart." },
  { slug: "leashes-harnesses", name: "Leashes & Harnesses", icon: "link", img: "leashes",
    intro: "A well-fitted harness takes pressure off the throat, which matters most for small dogs, flat-faced breeds and dogs who pull. A front-clip harness helps while you teach loose-leash walking. You should be able to slide two fingers under any strap. Stick with a standard fixed leash of four to six feet. Retractable leashes make it hard to control a dog near traffic or other dogs." },
  { slug: "beds-crates", name: "Beds & Crates", icon: "home", img: "beds",
    intro: "A crate is a place your dog learns to rest calmly, and it helps a lot with house training. It should be big enough for your dog to stand, turn around and lie down, and no bigger. For beds, big and older dogs need thick foam that won't flatten. Dogs that destroy soft beds often do better on a raised cot." },
  { slug: "grooming", name: "Grooming & Coat Care", icon: "scissors", img: "grooming",
    intro: "The right grooming tools depend on your dog's coat. Double-coated breeds need an undercoat tool during shedding season. Curly and long coats need a slicker brush and a steel comb to stop mats. Every dog needs regular nail trims and tooth brushing. Small breeds especially are prone to dental disease, and daily brushing is the best prevention." },
  { slug: "health", name: "Health & Supplements", icon: "health", img: "health",
    intro: "Supplements aren't regulated the way medications are, so quality varies widely between brands. Look for brands that publish testing results or carry the NASC Quality Seal. Most healthy dogs eating a complete diet don't need supplements. Fish oil, probiotics and joint supplements are the ones vets suggest most often, for specific reasons. Ask your vet before starting any supplement." },
  { slug: "cleanup", name: "Cleanup", icon: "leaf", img: "cleanup",
    intro: "For accidents, use an enzyme cleaner. Ordinary cleaners hide the smell from you but not from your dog, and dogs tend to go again where they can still smell an old accident. Heavy shedders make a handheld pet vacuum worth having, and thick poop bags are worth the few extra cents." },
  { slug: "travel-outdoors", name: "Travel & Outdoors", icon: "mountain", img: "leashes",
    intro: "Very few dog car restraints have been crash-tested by anyone independent. The Center for Pet Safety is the main group that tests them, so its certification is worth looking for. For hiking and winter walks, boots or paw wax protect pads from rough trails, ice, salt and hot pavement. Any dog on a boat should wear a life jacket." },
  { slug: "training", name: "Training Gear", icon: "award", img: "toys",
    intro: "Reward-based training works best and is the approach vets and certified trainers recommend. Basic gear is cheap: a clicker or a marker word, a treat pouch so rewards are always on hand, and small soft treats. For dogs who pull hard, a head collar can help, but introduce it slowly. Skip prong, choke and shock collars." },
];
const CAT_KEY = { food: "food", treats: "treats-chews", toys: "toys", leashes: "leashes-harnesses", beds: "beds-crates",
  grooming: "grooming", health: "health", cleanup: "cleanup", travel: "travel-outdoors", training: "training" };
export const catBySlug = new Map(SHOP_CATEGORIES.map((c) => [c.slug, c]));

export const shopProducts = products.map((p) => {
  const cat = catBySlug.get(CAT_KEY[p.category]);
  if (!cat) throw new Error(`Unknown product category ${p.category} (${p.name})`);
  return { ...p, cat, img: `/images/products/product_${cat.img}.webp`, links: retailerLinks(p) };
});
export const productsIn = (slug) => shopProducts.filter((p) => p.cat.slug === slug);

function retailerLinks(p) {
  // A product can list its own direct links (for example a brand's affiliate program) to override the defaults.
  if (p.links?.length) return p.links.map((l) => ({ ...l, affiliate: Boolean(l.affiliate) }));
  const q = encodeURIComponent(p.query);
  const amazon = `https://www.amazon.com/s?k=${q}${AMAZON_TAG ? `&tag=${encodeURIComponent(AMAZON_TAG)}` : ""}`;
  const chewyUrl = `https://www.chewy.com/s?query=${q}`;
  const chewy = CHEWY_BASE ? CHEWY_BASE + encodeURIComponent(chewyUrl) : chewyUrl;
  return [
    { retailer: "Amazon", url: amazon, affiliate: Boolean(AMAZON_TAG) },
    { retailer: "Chewy", url: chewy, affiliate: Boolean(CHEWY_BASE) },
  ];
}
export const relFor = (l) => (l.affiliate ? "sponsored nofollow noopener" : "nofollow noopener");

/* Breed -> gear. Each tag on a product says which kind of dog it especially suits. */
const BRACHY = /bulldog|pug|boston terrier|boxer|shih tzu|pekingese|lhasa|brussels griffon|japanese chin|affenpinscher|dogue de bordeaux|cavalier|mastiff/i;
const WATER = /retriever|spaniel|water dog|newfoundland|setter|poodle|portuguese|lagotto|barbet/i;
export function breedNeeds(b) {
  const n = new Map();
  const hi = b.energyLevel === "High" || b.energyLevel === "Very High";
  const big = b.sizeCategory === "Large" || b.sizeCategory === "Giant";
  if (b.sheddingLevel === "High" || b.sheddingLevel === "Very High") n.set("shedder", `${b.name}s shed heavily`);
  if (b.sheddingLevel === "Low" || b.hypoallergenic) n.set("low-shed", `low-shedding coats still need regular brushing`);
  if (hi) n.set("high-energy", `${b.name}s have ${b.energyLevel.toLowerCase()} energy`);
  if (b.energyLevel === "Low") n.set("low-energy", `${b.name}s are fairly laid-back`);
  if (hi && (big || ["Sporting", "Hound", "Working", "Herding"].includes(b.breedGroup))) n.set("puller", `strong, driven dogs like ${b.name}s often pull`);
  if (b.energyLevel === "Very High" || ["Terrier", "Sporting", "Working"].includes(b.breedGroup)) n.set("chewer", `${b.name}s tend to be enthusiastic chewers`);
  if (b.sizeCategory === "Toy" || b.sizeCategory === "Small") n.set("small", `picked for small dogs`);
  if (BRACHY.test(b.name)) n.set("brachy", `easy on ${aAn(b.name)} ${b.name}'s airway and neck`);
  if (WATER.test(b.name) || b.breedGroup === "Sporting") n.set("water", `many ${b.name}s love the water`);
  if (b.breedGroup === "Hound") n.set("nose", `hounds love to work their nose`);
  if (big) n.set("senior", `big dogs like ${b.name}s benefit from joint support as they age`);
  // Most specific reasons first, so the note under each pick is the most telling one.
  const order = ["brachy", "shedder", "puller", "water", "nose", "senior", "low-shed", "high-energy", "chewer", "low-energy", "small"];
  return new Map(order.filter((k) => n.has(k)).map((k) => [k, n.get(k)]));
}
export function gearForBreed(b, max = 6) {
  const needs = breedNeeds(b);
  const scored = shopProducts
    .filter((p) => p.sizes.includes(b.sizeCategory === "Toy" ? "Toy" : b.sizeCategory))
    .map((p) => {
      const hits = [...needs.keys()].filter((t) => p.tags.includes(t));
      return { p, hits, score: hits.length * 3 + (p.pick ? 1 : 0) };
    })
    // A product with no matching need only qualifies if it suits every dog.
    .filter((s) => s.hits.length || s.p.tags.includes("everyone"))
    .sort((a, z) => z.score - a.score || a.p.name.localeCompare(z.p.name));
  const out = [], used = new Set();
  for (const s of scored) {
    if (out.length >= max) break;
    if (used.has(s.p.cat.slug)) continue;
    used.add(s.p.cat.slug);
    out.push({ ...s.p, reason: s.hits.length ? needs.get(s.hits[0]) : null });
  }
  return out;
}
