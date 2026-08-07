import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const target = process.env.DEPLOY_TARGET || "none";
const assets = ["index.html", "app.js", "styles.css", "hero.svg"];

if (!["none", "vercel", "cloudflare"].includes(target)) {
  throw new Error(`Unknown DEPLOY_TARGET: ${target}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const asset of assets) {
  await cp(path.join(root, asset), path.join(output, asset));
}

let html = await readFile(path.join(output, "index.html"), "utf8");
const analytics = target === "vercel"
  ? `    <script>
      window.va =
        window.va ||
        function () {
          (window.vaq = window.vaq || []).push(arguments);
        };
    </script>
    <script defer src="/_vercel/insights/script.js"></script>
`
  : "";

html = html.replace("    <!-- DEPLOYMENT_ANALYTICS -->", analytics.trimEnd());
await writeFile(path.join(output, "index.html"), html);

if (target === "cloudflare") {
  await writeFile(
    path.join(output, "_headers"),
    `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`,
  );
}

console.log(`Built ${assets.length} static assets for ${target}.`);
