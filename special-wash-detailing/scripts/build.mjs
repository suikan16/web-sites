import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { renderPage, pageNames } from "./render.mjs";
import { format } from "prettier";
const root = new URL("../public/", import.meta.url);
await mkdir(root, { recursive: true });
const writePage = async (name, html) =>
  writeFile(
    new URL(name, root),
    await format(html, { parser: "html", printWidth: 100 }),
    "utf8",
  );
for (const name of pageNames) await writePage(name, renderPage(name));
// Set SITE_URL to the final domain when generating production SEO files.
const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
if (siteUrl && !/^https?:\/\/[^\s]+$/.test(siteUrl))
  throw new Error("Некорректный SITE_URL");
await writeFile(
  new URL("robots.txt", root),
  `User-agent: *\nAllow: /\nDisallow: /api/\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ""}`,
);
const xmlEsc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
await writeFile(
  new URL("sitemap.xml", root),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pageNames.map((n) => `\n  <url><loc>${xmlEsc((siteUrl || "http://localhost:3000") + "/" + (n === "index.html" ? "" : n))}</loc></url>`).join("")}\n</urlset>\n`,
);
if (siteUrl) {
  for (const name of pageNames) {
    let html = renderPage(name);
    const url = xmlEsc(siteUrl + "/" + (name === "index.html" ? "" : name));
    html = html
      .replace(
        "</head>",
        `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"></head>`,
      )
      .replace(
        'content="/assets/logo.png"',
        `content="${xmlEsc(siteUrl)}/assets/logo.png"`,
      );
    await writePage(name, html);
  }
}
console.log(
  `Готово: ${pageNames.length} HTML-страниц в ${fileURLToPath(root)}`,
);
