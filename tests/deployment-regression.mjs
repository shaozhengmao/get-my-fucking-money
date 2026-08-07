import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const expectedAssets = ["app.js", "hero.svg", "index.html", "styles.css"];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function build(target) {
  const result = spawnSync(process.execPath, ["scripts/build-static.mjs"], {
    cwd: root,
    env: { ...process.env, DEPLOY_TARGET: target },
    encoding: "utf8",
  });
  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.exit(result.status || 1);
  }
}

function verify(target) {
  const files = readdirSync(output).sort();
  const expected = [...expectedAssets, ...(target === "cloudflare" ? ["_headers"] : [])].sort();
  assert(JSON.stringify(files) === JSON.stringify(expected), `${target} output contains unexpected files: ${files.join(", ")}`);

  const html = readFileSync(path.join(output, "index.html"), "utf8");
  assert(!html.includes("DEPLOYMENT_ANALYTICS"), `${target} output still contains the analytics placeholder`);
  assert(!existsSync(path.join(output, "README.md")), `${target} output must not include README.md`);
  assert(!existsSync(path.join(output, "SKILL.md")), `${target} output must not include SKILL.md`);

  if (target === "vercel") {
    assert(html.includes("/_vercel/insights/script.js"), "Vercel output must include Vercel Analytics");
    assert(!existsSync(path.join(output, "_headers")), "Vercel output must not include Cloudflare _headers");
  } else {
    assert(!html.includes("/_vercel/insights/script.js"), "Cloudflare output must not include Vercel Analytics");
    assert(existsSync(path.join(output, "_headers")), "Cloudflare output must include _headers");
  }
}

for (const target of ["vercel", "cloudflare"]) {
  build(target);
  verify(target);
}

console.log("Deployment regression passed: Vercel and Cloudflare outputs are isolated.");
