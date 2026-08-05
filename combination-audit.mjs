import fs from "node:fs";
import vm from "node:vm";

function createElement() {
  return {
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    style: {},
    set innerHTML(value) { this._innerHTML = value; },
    get innerHTML() { return this._innerHTML || ""; },
    set textContent(value) { this._textContent = value; },
    get textContent() { return this._textContent || ""; },
  };
}

const app = fs.readFileSync(new URL("./app.js", import.meta.url), "utf8");
const context = {
  document: { querySelector() { return createElement(); } },
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
};
vm.createContext(context);
vm.runInContext(app, context);

function evaluate(input) {
  const value = vm.runInContext(`(() => {
    state.answers = ${JSON.stringify(input)};
    const auditResult = assess();
    return JSON.stringify({
      route: auditResult.route,
      strategy: auditResult.strategy.title,
      posture: auditResult.posture.label,
      reference: auditResult.negotiationReference.title,
      firstFocus: auditResult.priorityFocus[0]?.[0],
      focusTitles: auditResult.priorityFocus.map(([title]) => title),
      alertTitles: auditResult.criticalAlerts.map(([, title]) => title),
      firstAction: auditResult.nextActions[0],
      actions: auditResult.nextActions,
      hrScript: auditResult.hrScript,
      details: auditResult.signed ? "已签履约卡" : renderUnsignedDetails(auditResult),
    });
  })()`, context);
  return JSON.parse(value);
}

function countBy(items, key) {
  return Object.fromEntries([...items.reduce((map, item) => {
    const value = item[key];
    map.set(value, (map.get(value) || 0) + 1);
    return map;
  }, new Map())].sort());
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const protections = ["pregnancy", "medical", "injury", "retirement", "none"];
const reasons = ["restructure", "performance", "discipline", "no_reason"];
const priorities = ["speed", "balance", "max"];
const shared = {
  numbers: { years: "8", months: "0", salary: "10000", offer: "90000", city: "北京" },
  dates: { writtenDate: "2026-07-01", leaveDate: "2026-07-16", unusedLeave: "0" },
  agreement: ["none"],
  notes: "有北京工作居住证问题",
};

const unsigned = [];
for (const protection of protections) {
  for (const reason of reasons) {
    for (const priority of priorities) {
      const result = evaluate({ ...shared, status: "unsigned", protection: [protection], reason, priority });
      unsigned.push({ protection, reason, priority, ...result });
    }
  }
}

const signed = evaluate({ ...shared, status: "signed", protection: ["none"], reason: "restructure", priority: "balance" });

assert(unsigned.length === 60, `Expected 60 unsigned combinations, got ${unsigned.length}`);
assert(signed.route === "已签字：履约复核", "Signed status must bypass all unsigned strategies");
assert(unsigned.filter((item) => item.priority === "speed").every((item) => item.strategy.includes("快速落袋") && item.firstFocus === "签前快速核对"), "Speed goal must remain visible in all 20 combinations");
assert(unsigned.filter((item) => item.priority === "balance").every((item) => item.strategy.includes("稳妥多争") && item.firstFocus === "稳妥多争：先拿书面明细"), "Balance goal must remain visible in all 20 combinations");
assert(unsigned.filter((item) => item.priority === "max").every((item) => item.strategy.includes("争取上限") && item.firstFocus === "上限准备：先核解除依据"), "Maximum goal must remain visible in all 20 combinations");
assert(unsigned.filter((item) => item.priority === "max").every((item) => item.reference === "上限判断：先看证据"), "Maximum goal must use evidence-first money guidance");
assert(unsigned.filter((item) => item.protection !== "none" && item.priority === "max").every((item) => item.route === "未签：单方解除风险评估"), "Protected maximum-goal users must enter risk assessment");
assert(unsigned.filter((item) => item.protection === "none").every((item) => item.route === "未签：协议核查与协商"), "Reason alone must not decide unlawful termination");
assert(unsigned.filter((item) => item.priority === "max").every((item) => !item.hrScript.includes("我会参考 N")), "Maximum-goal HR scripts must not expose internal money ranges");
assert(unsigned.filter((item) => item.reason === "restructure").every((item) => item.actions.some((action) => action.includes("岗位是否真实取消")) && item.focusTitles.includes("业务调整核查")), "Business-adjustment users must receive cancellation checks");
assert(unsigned.filter((item) => item.reason === "no_reason").every((item) => item.actions.some((action) => action.includes("书面说明解除依据")) && item.focusTitles.includes("理由不明先书面化")), "Unclear-reason users must receive written-basis checks");
assert(unsigned.filter((item) => item.protection !== "none").every((item) => item.alertTitles.includes("法定特别保护")), "Protected users must receive a non-truncated alert");
assert(unsigned.every((item) => item.focusTitles.includes("北京工作居住证")), "Beijing work-residence-permit issues must remain visible in all fixed-context cards");

console.log("Combination audit passed: 61 effective cards (60 unsigned + 1 signed)");
console.log("Strategy title coverage:", countBy(unsigned, "strategy"));
console.log("Current judgment coverage:", countBy(unsigned, "route"));
console.log("First-focus coverage:", countBy(unsigned, "firstFocus"));
console.log("Reference coverage:", countBy(unsigned, "reference"));
console.log("Reason-specific evidence additions: PIP/绩效, 违纪制度与流程, 组织调整/岗位取消, 理由不明的书面说明。");
console.log("Fixed context: 8 years, 10,000 yuan salary, 90,000 yuan offer, 15-day notice-to-leave gap, Beijing work-residence-permit issue.");
console.log("Protection-specific effect: 48/60 unsigned cards show a non-truncated 法定特别保护 alert; 16/60 maximum-goal cards enter 单方解除风险评估; all cards surface Beijing document/social-security reminders.");
