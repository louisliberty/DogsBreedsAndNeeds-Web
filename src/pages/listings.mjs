import { existsSync } from "node:fs";
import path from "node:path";
import { h, aAn } from "../lib/html.mjs";
import { icon } from "../lib/icons.mjs";
import { breadcrumb, breadcrumbLd, pageHero } from "../lib/components.mjs";
import { markdown, markdownInline } from "../lib/markdown.mjs";
import {
  breeds, breedBySlug, rescues, rescuesBySlug, articles, BREED_GROUPS,
  ARTICLE_CATEGORIES, breedThumb, breedImg, breedAlt, fmtDate, DOMAIN, SITE_NAME, ROOT,
} from "../lib/data.mjs";
import { raw } from "../lib/html.mjs";
import { SHOP_CATEGORIES, shopProducts, relFor, AMAZON_DISCLOSURE } from "../lib/shop.mjs";
import { comparisons, comparePath } from "./comparisons.mjs";

/* ---------------- Rescue ---------------- */

// When the rescue listings were last verified by hand (see data/rescues.json).
const RESCUES_CHECKED = "November 2026";

export function rescueHub() {
  const items = [...rescuesBySlug.entries()]
    .map(([slug, list]) => ({ b: breedBySlug.get(slug), count: list.length }))
    .filter((x) => x.b);
  const groups = {};
  for (const it of items) (groups[it.b.breedGroup] ||= []).push(it);
  const sortedGroups = Object.entries(groups)
    .map(([g, list]) => [g, list.sort((a, b) => a.b.name.localeCompare(b.b.name))])
    .sort(([a], [b]) => a.localeCompare(b));
  const crumbs = [{ href: "/", label: "Home" }, { href: "/rescue", label: "Rescue Directory" }];

  const body = h`
<div class="wrap-md page">
  ${pageHero("heart", "Dog Breed Rescue Directory", "Browse breed-specific rescue organizations across the United States. Adopting from a breed-specific rescue means your new dog comes from foster care with people who know the breed inside and out.")}
  <div class="badges center mb-8"><span class="badge badge-secondary">${rescues.length} rescue organizations</span><span class="badge badge-secondary">${items.length} breeds</span><span class="badge badge-secondary">Links checked ${RESCUES_CHECKED}</span></div>
  ${sortedGroups.map(([g, list]) => h`
  <section class="mb-8">
    <h2 class="h3 mb-4">${g} Group</h2>
    <div class="grid cards-3 tight">
      ${list.map(({ b, count }) => h`<a href="/rescue/${b.slug}" class="card card-link row-card"><img src="${breedThumb(b.slug)}" alt="${breedAlt(b)}" width="56" height="56" loading="lazy" decoding="async"><div class="min-w-0"><h3 class="small strong truncate">${b.name}</h3><p class="muted xsmall">${count} rescue${count !== 1 ? "s" : ""}</p></div></a>`)}
    </div>
  </section>`)}
  <section class="card card-pad card-primary center mt-8">
    <h2 class="h4 mb-2">Why Adopt from a Breed-Specific Rescue?</h2>
    <p class="muted small mb-4 mx-auto max-xl">Breed-specific rescues understand the temperament, exercise needs, health concerns, and grooming requirements of their breed. They evaluate dogs in foster homes, match adopters carefully, and remain a lifelong resource. Don't see a rescue for your breed? Each AKC breed club lists rescue contacts in the <a href="https://www.akc.org/akc-rescue-network/" target="_blank" rel="noopener">AKC Rescue Network</a>, or read our ethical sourcing guide.</p>
    <div class="btn-row center"><a href="/find-a-breeder" class="btn btn-outline">Find an Ethical Breeder</a><a href="/ethical-sourcing" class="btn btn-outline">Ethical Sourcing Guide</a></div>
  </section>
</div>`;

  const sortedItems = [...items].sort((a, b) => a.b.name.localeCompare(b.b.name));
  return {
    path: "/rescue",
    title: "Dog Breed Rescue Directory: Find Breed-Specific Rescues by Breed | Dog Breeds & Needs",
    description: `Browse rescue organizations for ${items.length}+ popular dog breeds. Adopt a Golden Retriever, Labrador, German Shepherd, Bulldog, Beagle, and more from breed-specific rescues nationwide.`,
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Breed-Specific Rescue Directories",
        numberOfItems: sortedItems.length,
        itemListElement: sortedItems.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: `${DOMAIN}/rescue/${it.b.slug}`, name: `${it.b.name} Rescues` })),
      },
    ],
    body,
  };
}

function rescueBreed(slug, list) {
  const b = breedBySlug.get(slug);
  const crumbs = [{ href: "/", label: "Home" }, { href: "/rescue", label: "Rescue Directory" }, { href: `/rescue/${slug}`, label: `${b.name} Rescue` }];
  const body = h`
<div class="wrap-md page">
  ${breadcrumb(crumbs)}
  ${pageHero("heart", `${b.name} Rescue Organizations`, `${list.length} rescue organization${list.length !== 1 ? "s" : ""} placing ${b.name}s in adoptive homes across the United States.`)}
  <div class="center mb-8"><img class="rescue-hero-img" src="${breedThumb(slug)}" alt="${breedAlt(b)}" width="192" height="144" decoding="async"></div>
  <div class="stack mb-8">
    ${list.map((org) => h`<section class="card card-pad">
      <div class="row-between mb-2 wrap-row"><h2 class="h4">${org.name}</h2><span class="badge">${org.region}</span></div>
      ${org.description ? h`<p class="muted small mb-3">${org.description}</p>` : ""}
      <div class="btn-row">
        ${org.url ? h`<a href="${org.url}" class="btn btn-primary btn-sm" target="_blank" rel="noopener nofollow">${icon("external")} Visit Website</a>` : ""}
        ${org.email ? h`<a href="mailto:${org.email}" class="btn btn-outline btn-sm break">${icon("mail")} ${org.email}</a>` : ""}
        ${org.phone ? h`<a href="tel:${org.phone.replace(/[^0-9+]/g, "")}" class="btn btn-outline btn-sm">${icon("phone")} ${org.phone}</a>` : ""}
      </div>
    </section>`)}
  </div>
  <p class="muted small center mb-8">Every link on this page was checked in ${RESCUES_CHECKED}. Rescues change, so confirm details with the group before applying. Looking for more options? Try the <a href="https://www.akc.org/akc-rescue-network/" target="_blank" rel="noopener">AKC Rescue Network</a>.</p>
  <section class="card card-pad card-primary center">
    <h2 class="h4 mb-2">Why Adopt ${aAn(b.name)} ${b.name}?</h2>
    <p class="muted small mb-4 mx-auto max-xl">${b.name}s are known for being ${b.temperamentSummary.toLowerCase().replace(/, ([^,]*)$/, ", and $1")}. Read the full breed profile to learn about exercise needs, grooming, training, and health before adopting.</p>
    <div class="btn-row center"><a href="/breeds/${slug}" class="btn btn-outline">${icon("paw")} ${b.name} Breed Profile</a><a href="/find-a-breeder" class="btn btn-outline">Find an Ethical Breeder</a></div>
  </section>
</div>`;
  return {
    path: `/rescue/${slug}`,
    title: `${b.name} Rescue Organizations: Adopt ${aAn(b.name)} ${b.name} Near You | Dog Breeds & Needs`,
    description: `Directory of ${list.length} ${b.name} rescue organizations across the United States. Find ${aAn(b.name)} ${b.name} to adopt, contact info, regions served, and websites for each rescue.`,
    ogType: "article",
    jsonLd: [
      breadcrumbLd(crumbs),
      ...list.filter((r) => r.url).map((r) => ({
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": r.url,
        name: r.name,
        url: r.url,
        areaServed: r.region,
        ...(r.email ? { email: r.email } : {}),
        ...(r.phone ? { telephone: r.phone } : {}),
        ...(r.description ? { description: r.description } : {}),
      })),
    ],
    body,
  };
}

export const rescueBreedPages = () => [...rescuesBySlug.entries()].filter(([s]) => breedBySlug.has(s)).map(([s, l]) => rescueBreed(s, l));

/* ---------------- Blog ---------------- */

// A post counts as revised once it has been rewritten with sources; it then shows its updated date.
const isRevised = (a) => Boolean(a.updatedAt && a.sources?.length && a.updatedAt.slice(0, 10) !== a.publishedAt.slice(0, 10));
const postDate = (a) => isRevised(a)
  ? h`Updated <time datetime="${a.updatedAt}">${fmtDate(a.updatedAt)}</time>`
  : h`<time datetime="${a.publishedAt}">${fmtDate(a.publishedAt)}</time>`;

// Each post's own lifestyle photo lives at public/blog/<slug>.webp (+ thumbs/); fall back to the featured breed's portrait.
const hasBlogImg = (slug) => existsSync(path.join(ROOT, "public/blog", `${slug}.webp`));
const postImg = (a) => (hasBlogImg(a.slug) ? `/blog/${a.slug}.webp` : a.featuredBreed ? breedImg(a.featuredBreed) : a.featuredImage || null);
const postThumb = (a) => (hasBlogImg(a.slug) ? `/blog/thumbs/${a.slug}.webp` : a.featuredBreed ? breedThumb(a.featuredBreed) : null);

export function blogIndex() {
  const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Blog" }];
  const body = h`
<div class="wrap-md page">
  <h1 class="page-title">Dog Care Blog</h1>
  <p class="muted mb-6">Breed guides, lifestyle tips, adoption advice, and honest answers to the questions every dog owner asks.</p>
  <div class="input-icon mb-4">${icon("search", "ic search-ic")}<input type="search" class="input" placeholder="Search articles..." aria-label="Search articles" data-blog-search></div>
  <div class="chips mb-6">${["All", ...ARTICLE_CATEGORIES].map((c, i) => h`<button type="button" class="chip${i === 0 ? " is-active" : ""}" data-blog-cat="${c}" aria-pressed="${i === 0}">${c}</button>`)}</div>
  <div class="grid cols-2">
    ${articles.map((a) => h`<a href="/blog/${a.slug}" class="card card-link post-card" data-article data-category="${a.category}" data-text="${(a.title + " " + a.metaDescription + " " + a.tags.join(" ")).toLowerCase()}">
      ${postThumb(a) ? h`<div class="post-thumb"><img src="${postThumb(a)}" alt="" width="640" height="360" loading="lazy" decoding="async"></div>` : ""}
      <div class="card-body">
      <div class="row-start mb-2 wrap-row"><span class="badge badge-secondary">${a.category}</span><span class="muted xsmall row-start">${icon("calendar", "ic ic-xs")} ${postDate(a)}</span></div>
      <h2 class="h4 mb-2">${a.title}</h2>
      <p class="muted small clamp-3">${a.metaDescription}</p>
      </div>
    </a>`)}
  </div>
  <p class="muted center empty" data-blog-empty hidden>No articles match your filters.</p>
</div>`;
  return {
    path: "/blog",
    title: "Dog Care Blog: Breed Guides, Adoption & Lifestyle Articles | Dog Breeds & Needs",
    description: "In-depth dog care articles: best apartment dogs, hypoallergenic breeds, first-time owner guides, ethical adoption, and more, written for real dog owners.",
    scripts: ["blog"],
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Dog Breeds & Needs Blog",
        url: `${DOMAIN}/blog`,
        blogPost: articles.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: `${DOMAIN}/blog/${a.slug}`, ...(postImg(a) ? { image: `${DOMAIN}${postImg(a)}` } : {}), description: a.metaDescription, datePublished: a.publishedAt, dateModified: a.updatedAt })),
      },
    ],
    body,
  };
}

/* Optional article fields (all used by the rewritten posts):
 *   seoTitle    <title> text when it should differ from the H1 (no site suffix added)
 *   summary     answer-first lead paragraph shown under the H1
 *   featuredBreed  slug of a breed whose photo heads the post
 *   takeaways   ["..."]                     Key takeaways box
 *   breedTable  { filter, caption }        table built from breeds.json, placed at [[breed-table]]
 *   products    ["product-slug", ...]       shop picks, placed at [[gear]]
 *   faq         [{ q, a }]                  FAQ section + FAQPage schema (a may use inline markdown)
 *   sources     [{ title, publisher, url }] numbered Sources list + Article.citation
 *   method      override for the "How we wrote this" note
 */
// The top of a breed's weight range in pounds ("16-28 lbs" -> 28).
const maxWeight = (b) => { const n = (b.weightRange.match(/\d+(?:\.\d+)?/g) || []).map(Number); return n.length ? n[n.length - 1] : Infinity; };
// Grooming that is more than a weekly brush: clipping, stripping, daily care, cords, hairless skin care.
const DEMANDING_GROOMING = /clip|strip|professional|trim|cord|daily|every day|shear|groom every|two to three|2 to 3|3-4|3 to 4|several times|few times a week|every 4|every 6|mat|hairless|moistur/i;
const BREED_FILTERS = {
  hypoallergenic: (b) => b.hypoallergenic,
  // Low or moderate energy, a weekly brush or less, easy or moderate to train, and rarely or occasionally barks.
  lowMaintenance: (b) => ["Low", "Moderate"].includes(b.energyLevel) && !DEMANDING_GROOMING.test(b.groomingFrequency)
    && ["Easy", "Moderate"].includes(b.trainability) && ["Rare", "Occasional"].includes(b.barkingTendency),
  // Easy to train, not Very High energy, 4+/5 with kids, strangers and other dogs, and rarely or occasionally barks.
  beginner: (b) => b.trainability === "Easy" && b.energyLevel !== "Very High" && b.goodWithKids >= 4
    && b.strangerFriendliness >= 4 && b.goodWithDogs >= 4 && ["Rare", "Occasional"].includes(b.barkingTendency),
  // Marked apartment-suitable, low or moderate energy, and rarely or occasionally barks.
  apartment: (b) => b.apartmentSuitable && ["Low", "Moderate"].includes(b.energyLevel) && ["Rare", "Occasional"].includes(b.barkingTendency),
  // 5/5 with children, easy to train, and not Very High energy.
  family: (b) => b.goodWithKids === 5 && b.trainability === "Easy" && b.energyLevel !== "Very High",
  veryHighEnergy: (b) => b.energyLevel === "Very High",
  // 50 lb or less at the top of its range, low or moderate energy, easy or moderate to train, rarely or occasionally barks.
  // Large or giant, 4+/5 with children, strangers and other dogs, and low or moderate energy.
  gentleLarge: (b) => ["Large", "Giant"].includes(b.sizeCategory) && b.goodWithKids >= 4 && b.strangerFriendliness >= 4
    && b.goodWithDogs >= 4 && ["Low", "Moderate"].includes(b.energyLevel),
  solo: (b) => maxWeight(b) <= 50 && ["Low", "Moderate"].includes(b.energyLevel)
    && ["Easy", "Moderate"].includes(b.trainability) && ["Rare", "Occasional"].includes(b.barkingTendency),
};
const TABLE_COLUMNS = {
  energy: ["Energy", (b) => b.energyLevel],
  kids: ["Kids", (b) => `${b.goodWithKids}/5`],
  apartment: ["Apartment", (b) => (b.apartmentSuitable ? "Yes" : "No")],
  lifespan: ["Lifespan", (b) => b.lifespan.replace(/ years?$/, " yrs")],
  weight: ["Weight", (b) => b.weightRange],
  barking: ["Barking", (b) => b.barkingTendency],
  trainability: ["Training", (b) => b.trainability],
  size: ["Size", (b) => b.sizeCategory],
};
const SIZE_ORDER = ["Toy", "Small", "Medium", "Large", "Giant"];
const GROUP_ORDER = ["Herding", "Sporting", "Working", "Hound", "Terrier", "Toy", "Non-Sporting"];
// The wide last column: the breed's grooming needs (default) or exercise needs, from its profile.
const DETAIL_COLUMNS = { grooming: ["Grooming", (b) => b.groomingFrequency], exercise: ["Exercise", (b) => b.exerciseNeeds] };
const groupOf = (spec) => (spec.groupBy === "group"
  ? { order: GROUP_ORDER, key: (b) => b.breedGroup, label: (g) => `${g} Group` }
  : { order: SIZE_ORDER, key: (b) => b.sizeCategory, label: (g) => g });
function tableBreeds(spec) {
  const f = BREED_FILTERS[spec.filter];
  if (!f) throw new Error(`Unknown breedTable filter ${spec.filter}`);
  const { order, key } = groupOf(spec);
  const rank = (b) => (order.includes(key(b)) ? order.indexOf(key(b)) : order.length);
  return breeds.filter(f).sort((x, y) => rank(x) - rank(y) || (x.popularity ?? 999) - (y.popularity ?? 999) || x.name.localeCompare(y.name));
}
function breedTable(spec) {
  const list = tableBreeds(spec);
  const cols = (spec.columns || ["energy", "kids", "apartment"]).map((k) => TABLE_COLUMNS[k]);
  const [detailLabel, detail] = DETAIL_COLUMNS[spec.detail || "grooming"];
  const span = cols.length + 2;
  const { order, key, label } = groupOf(spec);
  const names = [...order, ...new Set(list.map(key).filter((g) => !order.includes(g)))];
  const groups = names.map((g) => [g, list.filter((b) => key(b) === g)]).filter(([, l]) => l.length);
  return h`<div class="data-table-wrap"><table class="data-table">
  <caption>${spec.caption || ""} Ratings come from our breed profiles; select a breed for the full profile.</caption>
  <thead><tr><th scope="col">Breed</th>${cols.map(([l]) => h`<th scope="col">${l}</th>`)}<th scope="col" class="groom">${detailLabel}</th></tr></thead>
  ${groups.map(([g, l]) => h`<tbody><tr class="group-row"><th colspan="${span}" scope="colgroup" class="group-cell">${label(g)} (${l.length})</th></tr>${l.map((b) => h`<tr><th scope="row"><a href="/breeds/${b.slug}">${b.name}</a><span class="groom-m">${detail(b)}</span></th>${cols.map(([, f]) => h`<td>${f(b)}</td>`)}<td class="small groom">${detail(b)}</td></tr>`)}</tbody>`)}
</table></div>`;
}
function gearBlock(slugs) {
  const items = slugs.map((sl) => {
    const p = shopProducts.find((x) => x.slug === sl);
    if (!p) throw new Error(`Unknown product ${sl}`);
    return p;
  });
  return h`<aside class="card card-pad gear-aside"><p class="eyebrow">${icon("bag", "ic ic-xs")} Gear that helps</p>
  <ul class="gear-list">${items.map((p) => h`<li><div><a href="/products/${p.cat.slug}" class="strong">${p.brand} ${p.name}</a><p class="muted xsmall">${p.why}</p></div><a class="btn btn-outline btn-sm" href="${p.links[0].url}" target="_blank" rel="${relFor(p.links[0])}">${p.links[0].retailer} ${icon("external")}</a></li>`)}</ul>
  <p class="muted xsmall">Some links may be affiliate links.${AMAZON_DISCLOSURE ? " " + AMAZON_DISCLOSURE : ""} <a href="/products/how-we-choose">How we choose products</a>.</p></aside>`;
}
const DEFAULT_METHOD = "Written by the Dog Breeds & Needs editorial team from the research and organizations cited below, plus the ratings in our own breed profiles. We are not veterinarians or allergists, and nothing here is medical advice. If health is a concern, talk to your doctor or vet.";

function blogPost(a) {
  const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Blog" }, { href: `/blog/${a.slug}`, label: a.title }];
  const url = `${DOMAIN}/blog/${a.slug}`;
  const fb = a.featuredBreed ? breedBySlug.get(a.featuredBreed) : null;
  if (a.featuredBreed && !fb) throw new Error(`Unknown featuredBreed ${a.featuredBreed}`);
  const image = postImg(a);
  const own = hasBlogImg(a.slug);
  const heroAlt = a.heroAlt || (fb ? breedAlt(fb) : a.title);
  const parts = (a.content || "").split(/^\[\[(breed-table|gear)\]\]$/m);
  const content = parts.map((p, i) => (i % 2 === 0 ? raw(markdown(p)) : p === "breed-table" ? breedTable(a.breedTable) : gearBlock(a.products || [])));
  const tableList = a.breedTable ? tableBreeds(a.breedTable) : [];
  const body = h`
<article class="wrap-sm page">
  <a href="/blog" class="btn btn-ghost btn-sm back-link">${icon("arrowLeft")} All Articles</a>
  ${breadcrumb(crumbs)}
  <div class="row-start wrap-row mb-3"><span class="badge badge-secondary">${a.category}</span><span class="muted xsmall row-start">${icon("calendar", "ic ic-xs")} ${postDate(a)}</span><span class="muted xsmall row-start">${icon("user", "ic ic-xs")} ${a.author}</span></div>
  <h1 class="page-title mb-3">${a.title}</h1>
  <p class="lead mb-6">${a.summary || a.metaDescription}</p>
  ${image ? h`<img src="${image}" alt="${heroAlt}" width="1280" height="${own ? 720 : 896}" class="rounded post-hero mb-6" fetchpriority="high" decoding="async">` : ""}
  ${a.takeaways?.length ? h`<section class="card card-pad card-primary mb-8"><h2 class="h4 mb-2">Key takeaways</h2><ul class="bullets">${a.takeaways.map((t) => h`<li>${raw(markdownInline(t))}</li>`)}</ul></section>` : ""}
  <div class="prose">${content}</div>
  ${a.faq?.length ? h`<section class="prose faq mt-8"><h2>Frequently asked questions</h2>${a.faq.map((f) => h`<h3>${f.q}</h3><p>${raw(markdownInline(f.a))}</p>`)}</section>` : ""}
  ${a.sources?.length ? h`<section class="card card-pad mt-8 prose-cards"><h2 class="h4 mb-2">${icon("book", "ic ic-sm")} How we wrote this</h2><p class="muted small">${a.method || DEFAULT_METHOD}</p><p class="muted small">Last reviewed ${fmtDate(a.updatedAt)}. Spotted an error? Email <a href="mailto:editorial@dogbreedsandneeds.com">editorial@dogbreedsandneeds.com</a>.</p></section>
  <section class="mt-6 sources"><h2 class="h4 mb-2">Sources</h2><ol class="small muted">${a.sources.map((s) => h`<li><a href="${s.url}" target="_blank" rel="noopener">${s.title}</a>${s.publisher ? h`. ${s.publisher}` : ""}</li>`)}</ol></section>` : ""}
  <div class="btn-row mt-8 pt-6 border-t">
    <a href="/blog" class="btn btn-outline">${icon("arrowLeft")} More Articles</a>
    <a href="/dog-breed-selector" class="btn btn-primary">Take the Breed Quiz</a>
  </div>
</article>`;
  const strip = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1");
  return {
    path: `/blog/${a.slug}`,
    title: a.seoTitle || `${a.title} | Dog Breeds & Needs`,
    description: a.metaDescription,
    ogType: "article",
    ...(image ? { ogImage: image, ogImageAlt: heroAlt, ...(own ? { ogImageW: 1280, ogImageH: 720 } : {}) } : {}),
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: a.title,
        description: a.metaDescription,
        url,
        mainEntityOfPage: url,
        datePublished: a.publishedAt,
        dateModified: a.updatedAt,
        author: { "@type": "Organization", name: a.author, url: `${DOMAIN}/about` },
        publisher: { "@type": "Organization", name: SITE_NAME, url: DOMAIN },
        articleSection: a.category,
        keywords: a.tags.join(", "),
        ...(image ? { image: DOMAIN + image } : {}),
        ...(a.sources?.length ? { citation: a.sources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url, ...(s.publisher ? { publisher: s.publisher } : {}) })) } : {}),
        ...(tableList.length ? { about: tableList.map((b) => ({ "@type": "Thing", name: b.name, url: `${DOMAIN}/breeds/${b.slug}` })) } : {}),
      },
      ...(a.faq?.length ? [{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(f.a) } })),
      }] : []),
      ...(tableList.length ? [{
        "@context": "https://schema.org", "@type": "ItemList", name: a.breedTable.caption || a.title, numberOfItems: tableList.length,
        itemListElement: tableList.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: `${DOMAIN}/breeds/${b.slug}` })),
      }] : []),
    ],
    body,
  };
}

export const blogPosts = () => articles.map(blogPost);

/* ---------------- Sitemap & 404 ---------------- */

export function sitemapPage() {
  const main = [
    ["/", "Home"], ["/breeds", "All Breeds"], ["/compare", "Compare Breeds"], ["/dog-breed-selector", "Breed Quiz"],
    ["/ethical-sourcing", "Ethical Sourcing Guide"], ["/find-a-breeder", "Find an Ethical Breeder"], ["/rescue", "Rescue Directory"],
    ["/blog", "Blog"], ["/products", "Shop"], ...SHOP_CATEGORIES.map((c) => [`/products/${c.slug}`, `Shop: ${c.name}`]), ["/products/how-we-choose", "How We Choose Products"], ["/about", "About"],
    ["/privacy", "Privacy Policy"], ["/terms", "Terms of Service"],
  ];
  const body = h`
<div class="wrap-md page">
  ${pageHero("map", "Dog Breeds & Needs Sitemap", "Complete directory of all pages on DogBreedsAndNeeds.com")}
  <section class="mb-8"><h2 class="h3 rule">Main Pages</h2><ul class="link-grid">${main.map(([href, l]) => h`<li><a href="${href}">${l}</a></li>`)}</ul></section>
  <section class="mb-8"><h2 class="h3 rule">All Breeds by Group (${breeds.length} total)</h2>
    ${BREED_GROUPS.map((g) => {
      const list = breeds.filter((b) => b.breedGroup === g);
      return h`<h3 class="h4 text-primary mt-4 mb-2">${g} Group (${list.length})</h3><ul class="link-grid four">${list.map((b) => h`<li><a href="/breeds/${b.slug}">${b.name}</a></li>`)}</ul>`;
    })}
  </section>
  <section class="mb-8"><h2 class="h3 rule">Rescue Directories (${rescuesBySlug.size})</h2><ul class="link-grid">${[...rescuesBySlug.keys()].filter((s) => breedBySlug.has(s)).map((s) => h`<li><a href="/rescue/${s}">${breedBySlug.get(s).name} Rescues</a></li>`)}</ul></section>
  <section class="mb-8"><h2 class="h3 rule">Breed Comparisons (${comparisons.length})</h2><ul class="link-grid two">${comparisons.map((c) => h`<li><a href="${comparePath(c)}">${c.A.name} vs ${c.B.name}</a></li>`)}</ul></section>
  <section><h2 class="h3 rule">Blog Articles (${articles.length})</h2><ul class="link-grid two">${articles.map((a) => h`<li><a href="/blog/${a.slug}">${a.title}</a></li>`)}</ul></section>
</div>`;
  return {
    path: "/sitemap",
    title: "Sitemap: All Dog Breeds & Pages | Dog Breeds & Needs",
    description: `View the complete sitemap for Dog Breeds & Needs. Browse all ${breeds.length} breed pages organized by group, plus guides, products, and tools.`,
    body,
  };
}

export function notFound() {
  return {
    path: "/404",
    canonical: false,
    noindex: true,
    title: "Page Not Found | Dog Breeds & Needs",
    description: `The page you're looking for doesn't exist. Return home or browse all ${breeds.length} dog breeds.`,
    body: h`<div class="wrap-sm page center not-found">
  ${icon("paw", "ic ic-404")}
  <p class="big-404">404</p>
  <h1 class="h2 mb-3">Page Not Found</h1>
  <p class="muted mb-8">Looks like this page has wandered off the trail. Don't worry, there are plenty of breeds to explore!</p>
  <div class="btn-row center"><a href="/" class="btn btn-primary btn-lg">${icon("home")} Go Home</a><a href="/breeds" class="btn btn-outline btn-lg">${icon("search")} Browse Breeds</a></div>
</div>`,
  };
}
