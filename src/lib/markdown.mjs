import { esc } from "./html.mjs";

// The small markdown subset the articles use: ## / ### headings, "- " and "1. " lists,
// pipe tables, paragraphs, **bold**, *italic* and [links](url).
function inline(s) {
  let v = esc(s);
  v = v.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
    const u = url.trim();
    const safe = /^(https?:|mailto:|\/|#)/i.test(u) ? u : "#";
    const ext = /^https?:/i.test(safe) && !safe.startsWith("https://dogbreedsandneeds.com");
    return `<a href="${safe}"${ext ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
  });
  v = v.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  v = v.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return v;
}

export const markdownInline = (s) => inline(s);

// A pipe table: header row, separator row (|---|---|), then body rows. The first column is a row header.
function table(rows) {
  const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const [head, , ...body] = rows;
  const hs = cells(head);
  return `<div class="data-table-wrap"><table class="data-table md-table">
<thead><tr>${hs.map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead>
<tbody>${body.map((r) => { const cs = cells(r); return `<tr><th scope="row">${inline(cs[0])}</th>${cs.slice(1).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`; }).join("\n")}</tbody>
</table></div>`;
}

export function markdown(md) {
  const out = [];
  let para = [];
  let list = null; // "ul" | "ol"
  let rows = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const endTable = () => { if (rows.length) { out.push(rows.length >= 3 ? table(rows) : `<p>${inline(rows.join(" "))}</p>`); rows = []; } };
  const open = (kind) => { if (list !== kind) { close(); out.push(`<${kind}>`); list = kind; } };
  for (const raw of (md || "").split("\n")) {
    const line = raw.trimEnd();
    if (line.trim().startsWith("|")) { flush(); close(); rows.push(line); continue; }
    endTable();
    if (!line.trim()) { flush(); close(); continue; }
    if (line.startsWith("### ")) { flush(); close(); out.push(`<h3>${inline(line.slice(4))}</h3>`); }
    else if (line.startsWith("## ")) { flush(); close(); out.push(`<h2>${inline(line.slice(3))}</h2>`); }
    else if (line.startsWith("- ")) { flush(); open("ul"); out.push(`<li>${inline(line.slice(2))}</li>`); }
    else if (/^\d+\. /.test(line)) { flush(); open("ol"); out.push(`<li>${inline(line.replace(/^\d+\. /, ""))}</li>`); }
    else { close(); para.push(line); }
  }
  endTable();
  flush();
  close();
  return out.join("\n");
}
