import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { renderPage, pageNames, esc } from "../scripts/render.mjs";

test("all seven pages have a single H1, Russian language and distinct SEO descriptions", () => {
  assert.equal(pageNames.length, 7);
  const descriptions = new Set();
  for (const name of pageNames) {
    const html = renderPage(name);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, name);
    assert.match(html, /<html lang="ru">/);
    assert.match(html, /application\/ld\+json/);
    descriptions.add(
      html.match(/<meta name="description" content="([^"]+)"/)[1],
    );
  }
  assert.equal(descriptions.size, 7);
});

test("every page uses a single hidden honeypot in each form", () => {
  for (const name of pageNames) {
    const forms = [
      ...renderPage(name).matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g),
    ];
    assert.equal(forms.length, 2);
    for (const [, form] of forms) {
      assert.equal((form.match(/name="website"/g) || []).length, 1);
      assert.match(form, /class="honeypot" hidden/);
    }
  }
});

test("calculator summary selector is shared between the markup and client", async () => {
  assert.match(renderPage("services.html"), /data-calc-summary/);
  const script = await readFile(
    new URL("../public/js/app.js", import.meta.url),
    "utf8",
  );
  assert.match(script, /\$\((['"])\[data-calc-summary\]\1\)/);
  assert.doesNotMatch(script, /\$\((['"])#calc-summary\1\)/);
});

test("local image and navigation destinations in generated pages all exist", async () => {
  for (const name of pageNames) {
    const html = renderPage(name);
    const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(
      (m) => m[1],
    );
    for (const ref of new Set(refs)) {
      if (/^(?:https?:|tel:|data:)/.test(ref)) continue;
      if (pageNames.includes(ref)) continue;
      await access(
        new URL(`../public/${ref.split("?")[0].replace(/^\//, "")}`, import.meta.url),
      );
    }
  }
});

test("content escaping prevents executable HTML in editable text", () => {
  assert.equal(
    esc('<img src=x onerror="bad()">&\''),
    "&lt;img src=x onerror=&quot;bad()&quot;&gt;&amp;&#39;",
  );
});
