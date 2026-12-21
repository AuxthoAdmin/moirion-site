import {renderEditions} from './localized-pages.mjs';
import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { minify } from "terser";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = process.env.MOIRION_SITE_OUTPUT ? resolve(root, process.env.MOIRION_SITE_OUTPUT) : join(root, "dist");
if (relative(root, output).startsWith('..') || output === resolve(root)) throw new Error('Output must be a child of the site checkout');

const publicPaths = [
  "404.html",
  "app-preview.html",
  "_headers",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "apple-touch-icon.png",
  ...[
    "favicon-32x32.png", "favicon-16x16.png", "og-image.png", "og-moirion-brand.png", "moirion-wordmark.svg",
    "logo-mark-dark.svg", "logo-mark-light.png",
    "auxtho-membership-ink.svg", "nvidia-inception-member.svg",
    "proof-write.png", "proof-archive.png", "proof-ask.png",
    "notebook.css", "notebook.js", "notebook-pen.js", "notebook-sheet.js",
    "notebook-rain.css", "notebook-rain.js", "notebook-rain-engine.js",
    "app-preview.css", "app-preview.js", "app-preview-host.css", "app-preview-host.js",
    "preview-seasons.js",
    "moirion.css", "moirion.js", "tailwind.css", "brand-links.css", "brand-links.js",
    "fonts/manrope-variable.ttf", "fonts/newsreader-variable.ttf",
    "fonts/Manrope-OFL.txt", "fonts/Newsreader-OFL.txt",
  ].map((name) => `assets/${name}`),
  "favicon.ico",
  "index.html",
  "privacy.html",
  "robots.txt",
  "site.webmanifest",
  "sitemap.xml",
  "terms.html",
];

if (process.env.MOIRION_SITE_OUTPUT) {
  // Explicit release outputs are always new; preserve dist and all old builds.
  await mkdir(dirname(output), { recursive: true });
  await mkdir(output);
} else {
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
}

for (const relativePath of publicPaths) {
  await mkdir(dirname(join(output, relativePath)), { recursive: true });
  await cp(join(root, relativePath), join(output, relativePath), {
    recursive: true,
  });
}

await renderEditions(output);

// Publish only compressed executable code; retain readable sources locally.
for (const relativePath of publicPaths.filter((path) => path.endsWith(".js"))) {
  const path = join(output, relativePath);
  const result = await minify(await readFile(path, "utf8"), {
    compress: true, mangle: true, format: { comments: false }, sourceMap: false,
  });
  if (!result.code) throw new Error(`Empty JavaScript output: ${relativePath}`);
  await writeFile(path, result.code);
}

console.log(`Cloudflare Pages output: ${output}`);
