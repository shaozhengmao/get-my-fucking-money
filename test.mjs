import { spawnSync } from "node:child_process";

const tests = ["smoke-test.mjs", "combination-audit.mjs", "reachable-path-audit.mjs"];

for (const test of tests) {
  const result = spawnSync(process.execPath, [test], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status || 1);
}
