import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as assets from "../public/js/asset-url.mjs";

test("car photos resolve both on the Node server and inside a GitHub Pages project folder", () => {
  assert.equal(typeof assets.assetUrl, "function");
  assert.equal(
    assets.assetUrl(
      "/assets/cars/sedan.webp",
      "https://wash.example/js/booking-ui.js",
    ),
    "https://wash.example/assets/cars/sedan.webp",
  );
  assert.equal(
    assets.assetUrl(
      "/assets/cars/sedan.webp",
      "https://suikan16.github.io/web-sites/special-wash-detailing/public/js/booking-ui.js",
    ),
    "https://suikan16.github.io/web-sites/special-wash-detailing/public/assets/cars/sedan.webp",
  );
});

test("shared browser modules work from the repository root without a second copy", async () => {
  for (const filename of ["app.js", "booking-ui.js"]) {
    const source = await readFile(
      new URL(`../public/js/${filename}`, import.meta.url),
      "utf8",
    );
    const imports = [
      ...source.matchAll(
        /from\s+["']([^"']*shared\/(?:content|core)\.mjs[^"']*)["']/g,
      ),
    ];
    assert.equal(imports.length, 2);
    for (const [, ref] of imports) {
      assert.equal(
        new URL(
          ref,
          `https://suikan16.github.io/web-sites/special-wash-detailing/public/js/${filename}`,
        ).pathname.replace(/\/[^/]+$/, ""),
        "/web-sites/special-wash-detailing/shared",
      );
      assert.equal(
        new URL(ref, `https://wash.example/js/${filename}`).pathname.replace(
          /\/[^/]+$/,
          "",
        ),
        "/shared",
      );
    }
  }
});

test("the repository entry opens the site directly with no project chooser", async () => {
  const entry = await readFile(
    new URL("../../index.html", import.meta.url),
    "utf8",
  );
  assert.match(
    entry,
    /http-equiv="refresh"[^>]+content="0;\s*url=special-wash-detailing\/public\/"/i,
  );
  assert.doesNotMatch(entry, /Открыть сайт|Проекты сайтов/);
});
