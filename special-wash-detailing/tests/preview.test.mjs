import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, access, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import * as preview from "../scripts/build-preview.mjs";

test("GitHub Pages preview works in a project subdirectory and contains no server files", async (t) => {
  assert.equal(typeof preview.buildPreview, "function");
  const temporary = await mkdtemp(join(tmpdir(), "special-wash-preview-"));
  t.after(async () => {
    assert.ok(resolve(temporary).startsWith(resolve(tmpdir()) + sep));
    await rm(temporary, { recursive: true, force: true });
  });
  const directory = await preview.buildPreview(temporary);
  const html = await readFile(join(directory, "index.html"), "utf8");
  assert.match(html, /data-preview="true"/);
  assert.match(html, /noindex/);
  const app = await readFile(join(directory, "js", "app.js"), "utf8");
  assert.ok(app.includes('from "../shared/content.mjs'));
  assert.ok(app.includes('from "../shared/core.mjs'));
  assert.doesNotMatch(app, /from ["']\/shared\//);
  const content = await readFile(
    join(directory, "shared", "content.mjs"),
    "utf8",
  );
  assert.doesNotMatch(content, /["']\/assets\//);
  for (const filename of [
    "server/app.mjs",
    ".env",
    ".env.example",
    "package.json",
    "data/requests.json",
  ]) {
    await assert.rejects(access(join(directory, filename)), { code: "ENOENT" });
  }
  for (const ref of [
    ...html.matchAll(/(?:src|href|data-photo)="([^"#]+)"/g),
  ].map((m) => m[1])) {
    if (/^(?:https?:|tel:|data:)/.test(ref)) continue;
    await access(join(directory, ref.split("?")[0]));
  }
  await access(join(temporary, "index.html"));
});
