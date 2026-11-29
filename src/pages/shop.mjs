// /products (shop home) and /products/<category>.
import { h } from "../lib/html.mjs";
import { icon } from "../lib/icons.mjs";
import { breadcrumb, breadcrumbLd } from "../lib/components.mjs";
import { DOMAIN } from "../lib/data.mjs";
import { SHOP_CATEGORIES, productsIn, shopProducts, relFor, AMAZON_TAG, SHOP_REVIEWED } from "../lib/shop.mjs";

const TIER = { $: "Budget-friendly", $$: "Mid-range", $$$: "Premium" };

export function disclosure() {
  return h`<section class="card card-pad card-primary mb-8 row-start">
    ${icon("shieldCheck", "ic text-primary")}
    <p class="small"><strong>How we make money: </strong>Some links on this page may be affiliate links. If you buy through one, we may earn a commission at no extra cost to you. It never decides what we list.${AMAZON_TAG ? " As an Amazon Associate we earn from qualifying purchases." : ""} <a href="/products/how-we-choose">How we choose products →</a></p>
  </section>`;
}

export function productCard(p, { reason = null, showCat = true } = {}) {
  const [primary, ...rest] = p.links;
  return h`<article class="card product">
  <div class="product-ph" aria-hidden="true">${icon(p.cat.icon, "ic ic-hero")}</div>
  <div class="card-body col">
    <div class="row-between mb-2">${showCat ? h`<a class="badge" href="/products/${p.cat.slug}">${p.cat.name}</a>` : h`<span></span>`}<span class="row-start">${p.pick ? h`<span class="badge badge-primary">${icon("sparkles", "ic ic-xs")} Top pick</span>` : ""}<span class="price" title="${TIER[p.priceTier]}"><b>${p.priceTier}</b><span>${"$$$".slice(p.priceTier.length)}</span></span></span></div>
    <p class="eyebrow">${p.brand}</p>
    <h3 class="h4 mb-2">${p.name}</h3>
    ${reason ? h`<p class="xsmall strong text-primary mb-2">${icon("paw", "ic ic-xxs")} Why for this breed: ${reason}</p>` : ""}
    <p class="muted small mb-3">${p.description}</p>
    ${p.bestFor?.length ? h`<p class="xsmall strong mb-1">Best for</p><div class="badges mb-3">${p.bestFor.slice(0, 3).map((b) => h`<span class="badge badge-secondary">${b}</span>`)}</div>` : ""}
    <div class="product-foot">
      <p class="muted xsmall"><span class="strong fg">Why we like it: </span>${p.why}</p>
      <a href="${primary.url}" class="btn btn-primary btn-sm w-full" target="_blank" rel="${relFor(primary)}">Check price on ${primary.retailer} ${icon("external")}</a>
      ${rest.length ? h`<p class="xsmall center muted">Also at ${rest.map((r, i) => h`${i ? ", " : ""}<a href="${r.url}" target="_blank" rel="${relFor(r)}">${r.retailer}</a>`)}</p>` : ""}
    </div>
  </div>
</article>`;
}

const catTile = (c) => h`<a href="/products/${c.slug}" class="card card-link card-pad center">${icon(c.icon, "ic ic-feature")}<h3 class="h4">${c.name}</h3><p class="muted xsmall">${productsIn(c.slug).length} picks</p></a>`;

export function shopHome() {
  const picks = shopProducts.filter((p) => p.pick);
  const body = h`
<div class="wrap-lg page">
  <div class="page-hero center">
    ${icon("bag", "ic ic-hero")}
    <h1>The Dog Gear Shop</h1>
    <p class="lead">${shopProducts.length} products picked for real dog problems, from pulling on the leash to fur on the sofa. Every pick says who it's for and why, and every link goes to a retailer you already know.</p>
  </div>
  ${disclosure()}
  <section class="mb-10">
    <h2 class="h3 mb-4">Shop by category</h2>
    <div class="grid cards-5">${SHOP_CATEGORIES.map(catTile)}</div>
  </section>
  <section class="card card-pad mb-10 row-start">
    ${icon("paw", "ic text-primary")}
    <p class="small"><strong>Shopping for a particular breed?</strong> Each <a href="/breeds">breed profile</a> has gear picks matched to that breed's size, coat and energy, with a note on why each one fits.</p>
  </section>
  <section class="mb-10">
    <div class="row-start wrap-row mb-4">${icon("sparkles", "ic text-primary")}<h2 class="h3">Top picks</h2><span class="muted xsmall">· Where to start in each category</span></div>
    <div class="grid cards-3">${picks.map((p) => productCard(p))}</div>
  </section>
  <p class="muted xsmall center">Product list last reviewed ${SHOP_REVIEWED}. Prices and availability change. Check the retailer before you buy.</p>
</div>`;
  return {
    path: "/products",
    title: "Dog Gear Shop: Food, Toys, Harnesses & More | Dog Breeds & Needs",
    description: `${shopProducts.length} dog products picked for real problems: pulling, shedding, chewing, crate training and more. See who each one is for, then buy from Amazon or Chewy.`,
    body,
  };
}

export function shopCategoryPages() {
  return SHOP_CATEGORIES.map((c) => {
    const items = productsIn(c.slug).sort((a, z) => Number(z.pick) - Number(a.pick) || a.name.localeCompare(z.name));
    const crumbs = [{ href: "/", label: "Home" }, { href: "/products", label: "Shop" }, { href: `/products/${c.slug}`, label: c.name }];
    const others = SHOP_CATEGORIES.filter((x) => x !== c);
    const body = h`
<div class="wrap-lg page">
  ${breadcrumb(crumbs)}
  <div class="page-hero center">
    ${icon(c.icon, "ic ic-hero")}
    <h1>${c.name}</h1>
    <p class="lead">${items.length} picks, each with a note on who it's for.</p>
  </div>
  ${disclosure()}
  <section class="card card-pad mb-8 prose-cards"><h2 class="h3">What to look for</h2><p class="muted">${c.intro}</p></section>
  <div class="grid cards-3 mb-10">${items.map((p) => productCard(p, { showCat: false }))}</div>
  <section class="mb-8">
    <h2 class="h3 mb-4">More categories</h2>
    <div class="chips">${others.map((o) => h`<a class="chip" href="/products/${o.slug}">${o.name}</a>`)}</div>
  </section>
  <p class="muted xsmall center">Last reviewed ${SHOP_REVIEWED}. Recommendations are general, not veterinary advice. Check with your vet about food, supplements and anything health-related.</p>
</div>`;
    return {
      path: `/products/${c.slug}`,
      title: `${c.name} for Dogs: ${items.length} Picks & What to Look For | Dog Breeds & Needs`,
      description: `${c.intro.split(". ")[0]}. See our ${items.length} ${c.name.toLowerCase()} picks and who each one suits.`.slice(0, 300),
      jsonLd: [breadcrumbLd(crumbs), {
        "@context": "https://schema.org", "@type": "CollectionPage", name: c.name, url: `${DOMAIN}/products/${c.slug}`,
        mainEntity: { "@type": "ItemList", numberOfItems: items.length,
          itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `${p.brand} ${p.name}` })) },
      }],
      body,
    };
  });
}
