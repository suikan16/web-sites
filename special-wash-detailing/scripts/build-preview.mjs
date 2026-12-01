import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));

async function adaptFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await adaptFiles(path);
      continue;
    }
    if (![".html", ".js", ".mjs", ".css"].includes(extname(path))) continue;
    let text = await readFile(path, "utf8");
    text = text
      .replace(/(["'])\/shared\//g, "$1../shared/")
      .replace(/(["'])\/assets\//g, "$1assets/");
    if (extname(path) === ".html") {
      text = text
        .replace('<html lang="ru">', '<html lang="ru" data-preview="true">')
        .replace(
          "</head>",
          '<meta name="robots" content="noindex, nofollow"></head>',
        );
    }
    await writeFile(path, text, "utf8");
  }
}

export async function buildPreview(
  outputRoot = resolve(projectRoot, "../docs"),
) {
  const siteDirectory = join(outputRoot, "special-wash-detailing");
  await mkdir(siteDirectory, { recursive: true });
  await cp(join(projectRoot, "public"), siteDirectory, {
    recursive: true,
    filter: (path) =>
      !["sitemap.xml", "robots.txt"].includes(path.split(/[\\/]/).at(-1)),
  });
  await mkdir(join(siteDirectory, "shared"), { recursive: true });
  for (const filename of ["content.mjs", "core.mjs"]) {
    await cp(
      join(projectRoot, "shared", filename),
      join(siteDirectory, "shared", filename),
    );
  }
  await adaptFiles(siteDirectory);
  const robots = "User-agent: *\nDisallow: /\n";
  await writeFile(join(siteDirectory, "robots.txt"), robots);
  await writeFile(join(outputRoot, "robots.txt"), robots);
  await writeFile(join(outputRoot, ".nojekyll"), "");
  await writeFile(
    join(outputRoot, "index.html"),
    `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Web Sites — предпросмотр проектов</title>
<style>*{box-sizing:border-box}body{margin:0;background:#111315;color:#f5f6f7;font:16px/1.6 Arial,sans-serif;min-height:100vh;display:grid;place-items:center;padding:32px}main{max-width:760px;width:100%}p{color:#a6adb5}h1{font-size:clamp(32px,6vw,52px);letter-spacing:-.05em;line-height:1.1}a{display:block;color:inherit;text-decoration:none;background:#202428;border:1px solid #ffffff20;border-radius:26px;overflow:hidden;transition:transform .2s}a:hover{transform:translateY(-4px)}a:focus-visible{outline:3px solid #e63835;outline-offset:5px}img{width:100%;height:280px;object-fit:cover;display:block}.copy{padding:26px}h2{margin:0;font-size:26px;letter-spacing:-.03em}.link{display:inline-block;background:#e63835;color:white;border-radius:100px;padding:12px 22px;margin-top:12px;font-weight:600}.note{font-size:14px}</style></head>
<body><main><p>WEB SITES · ВИЗУАЛЬНЫЙ ПРЕДПРОСМОТР</p><h1>Проекты сайтов.</h1><a href="special-wash-detailing/"><img src="special-wash-detailing/assets/photos/hero.webp" alt="Автомобиль Special Wash"><div class="copy"><h2>Special Wash Detailing</h2><p>Автомойка и детейлинг в Шаховской</p><span class="link">Открыть сайт</span></div></a><p class="note">Демонстрационные версии. Формы не отправляют заявки.</p></main></body></html>`,
  );
  return siteDirectory;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  console.log(`Предпросмотр GitHub Pages: ${await buildPreview()}`);
}
