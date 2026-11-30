// Static head-to-head breed comparisons: /compare/<a>-vs-<b>, one page per pair in data/comparisons.json.
// The interactive /compare tool still handles any other combination.
import { readFileSync } from "node:fs";
import path from "node:path";
import { h, raw } from "../lib/html.mjs";
import { icon } from "../lib/icons.mjs";
import { breadcrumb, breadcrumbLd } from "../lib/components.mjs";
import { markdownInline } from "../lib/markdown.mjs";
import { ROOT, DOMAIN, breedBySlug, breedThumb, breedImg, breedAlt, fmtDate } from "../lib/data.mjs";
import { HEALTH_TESTS, OFA_BREED_URL } from "./guides.mjs";

const iso = (s) => new Date(s.replace(" ", "T") + "Z").toISOString();
export const comparisons = JSON.parse(readFileSync(path.join(ROOT, "data/comparisons.json"), "utf8")).map((c) => {
  const a = breedBySlug.get(c.a), b = breedBySlug.get(c.b);
  if (!a || !b) throw new Error(`Comparison has unknown breed: ${c.a} / ${c.b}`);
  return { ...c, A: a, B: b, slug: `${c.a}-vs-${c.b}`, updatedAt: iso(c.updatedAt) };
});
export const comparePath = (c) => `/compare/${c.slug}`;
export const comparisonsFor = (slug) => comparisons.filter((c) => c.a === slug || c.b === slug);
const short = (b) => b.name.replace(/ Dog$/, "");
const strip = (s) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

// Trim to a word boundary for meta descriptions.
const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;:]$/, "") + "…");
const outOf5 = (n) => `${n}/5`;
const yesNo = (v) => (v ? "Yes" : "No");
// Rows of the side-by-side table: [label, value for a breed]
const ROWS = [
  ["AKC group", (b) => b.breedGroup],
  ["Popularity (AKC 2025)", (b) => (b.popularity ? `#${b.popularity}` : "Not ranked")],
  ["Size", (b) => b.sizeCategory],
  ["Weight", (b) => b.weightRange],
  ["Height", (b) => b.heightRange],
  ["Lifespan", (b) => b.lifespan],
  ["Temperament", (b) => b.temperamentSummary],
  ["Energy", (b) => b.energyLevel],
  ["Daily exercise", (b) => b.exerciseNeeds],
  ["Trainability", (b) => b.trainability],
  ["Barking", (b) => b.barkingTendency],
  ["Good with kids", (b) => outOf5(b.goodWithKids)],
  ["Good with other dogs", (b) => outOf5(b.goodWithDogs)],
  ["Good with cats", (b) => outOf5(b.goodWithCats)],
  ["Friendliness to strangers", (b) => outOf5(b.strangerFriendliness)],
  ["Apartment friendly", (b) => yesNo(b.apartmentSuitable)],
  ["Coat", (b) => b.coatType],
  ["Shedding", (b) => b.sheddingLevel],
  ["Hypoallergenic", (b) => yesNo(b.hypoallergenic)],
  ["Grooming", (b) => b.groomingFrequency],
  ["Common health issues", (b) => b.commonHealthIssues],
];
const testsFor = (b) => HEALTH_TESTS[b.name];

function comparisonPage(c) {
  const { A, B } = c;
  const title = `${A.name} vs ${B.name}`;
  const crumbs = [{ href: "/", label: "Home" }, { href: "/compare", label: "Compare" }, { href: comparePath(c), label: title }];
  const related = comparisons.filter((o) => o !== c && (o.a === c.a || o.b === c.a || o.a === c.b || o.b === c.b));
  const anyTests = testsFor(A) || testsFor(B);
  const testCell = (b) => {
    const t = testsFor(b);
    return t ? h`${t.required.join(", ")}. <a href="${OFA_BREED_URL(t.code)}" target="_blank" rel="noopener">OFA list</a>` : h`<a href="https://ofa.org/chic-programs/browse-by-breed/" target="_blank" rel="noopener">Check OFA's breed list</a>`;
  };
  const body = h`
<article class="wrap-md page">
  <a href="/compare" class="btn btn-ghost btn-sm back-link">${icon("arrowLeft")} Compare any breeds</a>
  ${breadcrumb(crumbs)}
  <h1 class="page-title mb-2">${title}</h1>
  <p class="muted xsmall mb-4">Last updated <time datetime="${c.updatedAt}">${fmtDate(c.updatedAt)}</time></p>

  <div class="vs-hero mb-6">
    ${[A, B].map((b, i) => h`${i ? h`<span class="vs-badge" aria-hidden="true">vs</span>` : ""}<a href="/breeds/${b.slug}" class="vs-side card card-link"><div class="media-43"><img src="${breedThumb(b.slug)}" alt="${breedAlt(b)}" width="480" height="336" fetchpriority="high" decoding="async"></div><div class="card-body-sm"><span class="strong">${b.name}</span><span class="muted xsmall">${b.sizeCategory} · ${b.breedGroup} Group</span></div></a>`)}
  </div>

  <section class="card card-pad card-primary mb-6">
    <h2 class="h4 mb-2">The short answer</h2>
    <p class="small">${raw(markdownInline(c.answer))}</p>
  </section>

  <div class="grid cols-2 mb-8">
    <div class="verdict verdict-yes"><h3>${icon("check")} Choose the ${short(A)} if…</h3><p>${c.chooseA}</p></div>
    <div class="verdict verdict-yes"><h3>${icon("check")} Choose the ${short(B)} if…</h3><p>${c.chooseB}</p></div>
  </div>

  <section class="mb-8">
    <h2 class="h3 mb-2">${short(A)} vs ${short(B)} side by side</h2>
    <div class="data-table-wrap"><table class="data-table vs-table">
      <thead><tr><th scope="col">Trait</th><th scope="col"><a href="/breeds/${A.slug}">${A.name}</a></th><th scope="col"><a href="/breeds/${B.slug}">${B.name}</a></th></tr></thead>
      <tbody>
        ${ROWS.map(([label, f]) => { const va = f(A), vb = f(B); return h`<tr${va === vb ? raw(' class="same"') : ""}><th scope="row">${label}</th><td>${va}</td><td>${vb}</td></tr>`; })}
        ${anyTests ? h`<tr><th scope="row">Recommended health tests (OFA CHIC)</th><td>${testCell(A)}</td><td>${testCell(B)}</td></tr>` : ""}
      </tbody>
      <caption>Ratings are out of 5. Rows where both breeds match are shaded. Data from our full <a href="/breeds/${A.slug}">${A.name}</a> and <a href="/breeds/${B.slug}">${B.name}</a> profiles.</caption>
    </table></div>
  </section>

  <section class="prose mb-8">
    <h2>Key differences</h2>
    ${c.differences.map((d) => h`<h3>${d.title}</h3><p>${raw(markdownInline(d.text))}</p>`)}
    <h2>What they have in common</h2>
    <p>${raw(markdownInline(c.similarities))}</p>
  </section>

  <section class="prose faq mb-8">
    <h2>Frequently asked questions</h2>
    ${c.faq.map((f) => h`<h3>${f.q}</h3><p>${raw(markdownInline(f.a))}</p>`)}
  </section>

  <section class="card card-pad card-tint mb-8">
    <h2 class="h4 mb-2">How we compared them</h2>
    <p class="muted small">The table comes from our breed profiles, which are written from published breed standards and breed-club information, and the health tests come from the Orthopedic Foundation for Animals (OFA) CHIC program. Individual dogs vary: meet the parents, ask about health results, and talk to your vet. Want to add a third breed? <a href="/compare?breeds=${c.a},${c.b}">Open this pair in the compare tool</a>.</p>
  </section>

  ${related.length ? h`<section class="mb-8">
    <h2 class="h3 mb-4">More comparisons</h2>
    <div class="grid cards-3">${related.slice(0, 6).map((o) => h`<a href="${comparePath(o)}" class="card card-link card-body"><span class="strong small">${o.A.name} vs ${o.B.name}</span></a>`)}</div>
  </section>` : ""}

  <div class="grid cols-2">
    ${[A, B].map((b) => h`<a href="/breeds/${b.slug}" class="btn btn-outline">Read the full ${b.name} profile ${icon("arrowRight")}</a>`)}
  </div>
</article>`;
  return {
    path: comparePath(c),
    title: `${title}: Size, Temperament, Health & Care Compared | Dog Breeds & Needs`,
    description: c.description || clip(strip(c.answer), 158),
    ogImage: breedImg(A.slug), ogImageW: 1280, ogImageH: 896, ogImageAlt: breedAlt(A), ogType: "article",
    body,
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        "@context": "https://schema.org", "@type": "Article",
        headline: `${title}: Size, Temperament, Health & Care Compared`,
        description: strip(c.answer),
        image: [`${DOMAIN}${breedImg(A.slug)}`, `${DOMAIN}${breedImg(B.slug)}`],
        url: `${DOMAIN}${comparePath(c)}`, mainEntityOfPage: `${DOMAIN}${comparePath(c)}`,
        dateModified: c.updatedAt,
        author: { "@type": "Organization", name: "Dog Breeds & Needs" },
        publisher: { "@type": "Organization", name: "Dog Breeds & Needs", url: DOMAIN },
        about: [{ "@type": "Thing", name: `${A.name} dog breed` }, { "@type": "Thing", name: `${B.name} dog breed` }],
      },
      {
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(f.a) } })),
      },
    ],
  };
}

export default function comparisonPages() {
  const seen = new Set();
  for (const c of comparisons) {
    const key = [c.a, c.b].sort().join("|");
    if (seen.has(key)) throw new Error(`Duplicate comparison ${c.slug}`);
    seen.add(key);
  }
  return comparisons.map(comparisonPage);
}
