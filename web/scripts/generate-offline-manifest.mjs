import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const assets = path.join(dist, "assets");

if (!existsSync(path.join(dist, "index.html")) || !existsSync(assets)) {
  throw new Error("Production output is missing; run Vite before generating the offline manifest");
}

const atlasPaintings = new Set(readdirSync(path.join(root, "src/assets/atlas")).map(name => path.basename(name, ".webp")));
const storyArt = readdirSync(path.join(root, "src/assets/art"))
  .filter(name => /^story-.*\.webp$/.test(name))
  .map(name => path.basename(name, ".webp"));
const bundleUrls = readdirSync(assets, { withFileTypes: true })
  .filter((entry) => entry.isFile() && (
    /\.(?:js|css|woff)$/.test(entry.name)
    || (entry.name.startsWith("nl-voice-") && entry.name.endsWith(".mp3"))
    || (entry.name.endsWith(".webp") && atlasPaintings.has(entry.name.replace(/-[a-zA-Z0-9_-]{8}\.webp$/, "")))
    || /^(?:roost-|grove-|cover-|garage-|kingdom-|unicorn-(?:turn|float|prance|rest)-v2).*\.webp$/.test(entry.name)
    || /^story-.+-[0-9]+-.*\.webp$/.test(entry.name)
    || /^nico-(?:explorer-atlas|professions(?:-[a-z]+)?-atlas|librarian)-.*\.webp$/.test(entry.name)
    || /^(?:dash-(?:babies|valley|goodies|slide)|premium-dinosaur-(?:overlook|species)-atlas|premium-fossil-expedition-atlas|cells|leaf|wing|cloth)-.*\.webp$/.test(entry.name)
    || /^wild-\d{2}-.*\.webp$/.test(entry.name)
    || /^boltbot-premium-poses-atlas-.*\.webp$/.test(entry.name)
    || /^crew-[a-z-]+-v3-.*\.webp$/.test(entry.name)
    || /^sparky-(?:idle|sit|high-five|fetch-tool)-v2-.*\.webp$/.test(entry.name)
    || /^animal-forest-premium-habitats-atlas-.*\.webp$/.test(entry.name)
    || /^(?:wildlife-premium-clean-atlas|polar-bear-premium-v2|arctic-fox-premium-v2)-.*\.webp$/.test(entry.name)
    || /^(?:alien|aquatic|blob|candy|cloud|cosmic|dinosaur|dragon|ice-beast|jungle-beast|lizard-alien|mecha|royal|spirit|stone-golem|volcano)-.*\.webp$/.test(entry.name)
  ))
  .map((entry) => `/assets/${entry.name}`);

// A missing page otherwise leaves a blank scene on the first offline read.
for (const scene of storyArt) {
  if (!bundleUrls.some(url => url.startsWith(`/assets/${scene}-`) && url.endsWith(".webp"))) {
    throw new Error(`Missing offline Story Castle illustration: ${scene}`);
  }
}
const canonicalAssets = [
  ...readdirSync(path.join(dist,"games/word-rescue")).filter(name=>name.endsWith(".webp")).map(name=>"/games/word-rescue/"+name),
  "/assets/nico/video/court-v2/nico-basketball-poster.jpg",
  "/assets/3d/boltbot/canonical-boltbot.glb",
  "/assets/3d/nico/canonical-nico.glb",
];

for (const url of canonicalAssets) {
  const absolute = path.join(dist, url.slice(1));
  if (!existsSync(absolute) || readFileSync(absolute).byteLength === 0) {
    throw new Error(`Required Golden Adventure offline asset is missing: ${url}`);
  }
}

// Keep the fishing page and its relative scripts, sprites and fonts available offline.
const fishingRoot = "games/starfall-anglers";
const fishingFiles = readdirSync(path.join(dist, fishingRoot), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => "/" + path.relative(dist, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
// Old bookmarks now open the complete offline photo safari, including the album.
const safari = "/games/timberline-hunt/";
const safariAssets = readdirSync(path.join(dist,safari),{recursive:true,withFileTypes:true})
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => "/" + path.relative(dist,path.join(entry.parentPath,entry.name)).split(path.sep).join("/"));
const lagoon = "/games/luma-lagoon/";
const lagoonFiles = readdirSync(path.join(dist, lagoon), { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => lagoon + entry.name);
const skullwing = "/games/skullwing/";
const skullwingFiles = readdirSync(path.join(dist, skullwing), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => "/" + path.relative(dist, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
const mascaras = "/games/mascaras-del-volcan/";
const mascarasFiles = readdirSync(path.join(dist, mascaras), { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => mascaras + entry.name);
const moonpaw = "/games/moonpaw/";
const moonpawFiles = readdirSync(path.join(dist, moonpaw), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => "/" + path.relative(dist, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
const orchard = "/games/apple-hollow/";
const orchardFiles = readdirSync(path.join(dist, orchard), {recursive:true, withFileTypes:true}).filter(entry => entry.isFile() && entry.name !== "index.html").map(entry => "/" + path.relative(dist, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
const nicoVolcanCup = "/games/nico-volcan-cup/";
const nicoVolcanCupFiles = readdirSync(path.join(dist, nicoVolcanCup), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== "index.html")
  .map(entry => "/" + path.relative(dist, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
const manifest = {
  version: 1,
  assets: [...new Set([...bundleUrls, "/games/comet-quest/", "/games/language.js", "/games/language.css", "/orbit.svg", "/orbit-192.png", "/orbit-512.png", orchard, ...orchardFiles, nicoVolcanCup, ...nicoVolcanCupFiles, ...canonicalAssets, "/games/tlalmanalco/", "/games/tlalmanalco/cover.webp", "/" + fishingRoot + "/", ...fishingFiles, safari, ...safariAssets, lagoon, ...lagoonFiles, skullwing, ...skullwingFiles, mascaras, ...mascarasFiles, moonpaw, ...moonpawFiles])].sort(),
};
writeFileSync(path.join(dist, "offline-assets.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Generated offline-assets.json with ${manifest.assets.length} Golden Adventure assets.`);
