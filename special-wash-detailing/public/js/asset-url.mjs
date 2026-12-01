// Resolve photos relative to this JS folder, both on Node and on GitHub Pages.
export function assetUrl(path, moduleUrl = import.meta.url) {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(`../${path.replace(/^\/+/, "")}`, moduleUrl).href;
}
