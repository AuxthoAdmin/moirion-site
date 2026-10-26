import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { minify } from "terser";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "dist");

const publicPaths = [
  "404.html",
  "_headers",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "apple-touch-icon.png",
  ...[
    "favicon-32x32.png", "favicon-16x16.png", "og-image.png",
    "logo-mark-dark.svg", "logo-mark-light.png",
    "auxtho-membership-ink.svg", "nvidia-inception-member.svg",
    "proof-write.png", "proof-archive.png", "proof-ask.png",
    "notebook.css", "notebook.js", "notebook-pen.js", "notebook-sheet.js",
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

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const relativePath of publicPaths) {
  await mkdir(dirname(join(output, relativePath)), { recursive: true });
  await cp(join(root, relativePath), join(output, relativePath), {
    recursive: true,
  });
}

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
