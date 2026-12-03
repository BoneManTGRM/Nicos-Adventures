import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const assets = path.join(dist, "assets");

if (!existsSync(path.join(dist, "index.html")) || !existsSync(assets)) {
  throw new Error("Production output is missing; run Vite before generating the offline manifest");
}

const atlasPaintings = new Set(readdirSync(path.join(root, "src/assets/atlas")).map(name => path.basename(name, ".webp")));
const bundleUrls = readdirSync(assets, { withFileTypes: true })
  .filter((entry) => entry.isFile() && (
    /\.(?:js|css)$/.test(entry.name)
    || (entry.name.endsWith(".webp") && atlasPaintings.has(entry.name.replace(/-[a-zA-Z0-9_-]{8}\.webp$/, "")))
    || /^(?:garage-|kingdom-|unicorn-(?:turn|float|prance|rest)-v2).*\.webp$/.test(entry.name)
    || /^nico-(?:explorer-atlas|professions(?:-[a-z]+)?-atlas|librarian)-.*\.webp$/.test(entry.name)
    || /^boltbot-premium-poses-atlas-.*\.webp$/.test(entry.name)
    || /^crew-[a-z-]+-v3-.*\.webp$/.test(entry.name)
    || /^sparky-(?:idle|sit|high-five|fetch-tool)-v2-.*\.webp$/.test(entry.name)
    || /^animal-forest-premium-habitats-atlas-.*\.webp$/.test(entry.name)
    || /^(?:alien|aquatic|blob|candy|cloud|cosmic|dinosaur|dragon|ice-beast|jungle-beast|lizard-alien|mecha|royal|spirit|stone-golem|volcano)-.*\.webp$/.test(entry.name)
  ))
  .map((entry) => `/assets/${entry.name}`);
const canonicalAssets = [
  "/assets/3d/boltbot/canonical-boltbot.glb",
  "/assets/3d/nico/canonical-nico.glb",
];

for (const url of canonicalAssets) {
  const absolute = path.join(dist, url.slice(1));
  if (!existsSync(absolute) || readFileSync(absolute).byteLength === 0) {
    throw new Error(`Required Golden Adventure offline asset is missing: ${url}`);
  }
}

// Cache the hunting shell and built-in wildlife. Additional landscape and
// animation sheets enter the runtime cache as the player explores.
const hunt = "/games/timberline-hunt/";
const huntHtml = readFileSync(path.join(dist, hunt, "index.html"), "utf8");
const huntAssets = [...huntHtml.matchAll(/<(?:script|link)\b[^>]+?(?:src|href)="([^"]+)"/g)]
  .map(([, url]) => hunt + url);
huntAssets.push(hunt, hunt + "assets/trails/north.webp");
const gameAssets = [];
for (const directory of readdirSync(path.join(dist, "games"), { withFileTypes: true })) {
  if (!directory.isDirectory()) continue;
  const gamePath = "/games/" + directory.name + "/";
  const gameRoot = path.join(dist, gamePath);
  if (!existsSync(path.join(gameRoot, "index.html"))) continue;
  gameAssets.push(gamePath);
  for (const entry of readdirSync(gameRoot, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = path.join(entry.parentPath, entry.name);
    const relative = path.relative(gameRoot, file).split(path.sep).join("/");
    if (relative === "index.html") continue;
    if (gamePath === hunt && !/^assets\/(?:stride\/[^/]+\.webp|range\/[^/]+\.webp|trails\/[^/]+-badge\.png|landings\/[^/]+\/settle\.webp)$/.test(relative)) continue;
    gameAssets.push(gamePath + relative);
  }
}
const manifest = {
  version: 1,
  assets: [...new Set([...bundleUrls, ...canonicalAssets, ...huntAssets, ...gameAssets])].sort(),
};
writeFileSync(path.join(dist, "offline-assets.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Generated offline-assets.json with ${manifest.assets.length} Golden Adventure assets.`);
