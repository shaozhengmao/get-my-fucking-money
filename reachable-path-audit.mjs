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
  const source = "(() => {"
    + `state.answers = ${JSON.stringify(input)};`
    + "const result = assess();"
    + "return JSON.stringify({"
    + "route: result.route,"
    + "strategy: result.strategy.title,"
    + "reference: result.negotiationReference.title,"
    + "focus: result.priorityFocus.map(([title, body]) => title + ' ' + body).join('\\n'),"
    + "alerts: result.criticalAlerts.map(([, title, body]) => title + ' ' + body).join('\\n'),"
    + "actions: result.nextActions.slice(0, 3).join('\\n'),"
    + "details: result.signed ? renderSignedResult.toString() : renderUnsignedDetails(result),"
    + "script: result.hrScript,"
    + "});"
    + "})()";
  const serialized = vm.runInContext(source, context);
  return JSON.parse(serialized);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const protections = ["none", "pregnancy", "medical", "injury", "retirement"];
const reasons = ["restructure", "performance", "discipline", "no_reason"];
const goals = ["speed", "balance", "max"];
const dateCases = [
  ["missing", {}],
  ["short", { writtenDate: "2026-07-01", leaveDate: "2026-07-16" }],
  ["long", { writtenDate: "2026-07-01", leaveDate: "2026-08-15" }],
];
const moneyCases = [
  ["below_n_plus_one", { years: "8", months: "0", salary: "10000", offer: "80000" }],
  ["at_n_plus_one", { years: "8", months: "0", salary: "10000", offer: "90000" }],
  ["missing", { years: "", months: "", salary: "", offer: "" }],
];
const locationCases = [
  ["beijing", "北京"],
  ["other", "上海"],
];
const noteCases = [
  ["note", "有 RSU 未归属和北京工作居住证问题"],
  ["none", ""],
];

const missingVisibleSignals = new Map();
const coverage = { total: 0, routes: new Map(), strategies: new Map(), details: new Map() };

for (const protection of protections) {
  for (const reason of reasons) {
    for (const priority of goals) {
      for (const [dateKind, dates] of dateCases) {
        for (const [moneyKind, numbers] of moneyCases) {
          for (const [locationKind, city] of locationCases) {
            for (const [noteKind, notes] of noteCases) {
              const result = evaluate({
                status: "unsigned",
                protection: [protection],
                reason,
                priority,
                dates: { ...dates, unusedLeave: "0" },
                numbers: { ...numbers, city },
                notes,
              });
              const visible = `${result.alerts}\n${result.focus}\n${result.actions}\n${result.details}\n${result.script}`;
              const key = `${protection}/${reason}/${priority}/${dateKind}/${moneyKind}/${locationKind}/${noteKind}`;
              coverage.total += 1;
              coverage.routes.set(result.route, (coverage.routes.get(result.route) || 0) + 1);
              coverage.strategies.set(result.strategy, (coverage.strategies.get(result.strategy) || 0) + 1);
              const detailKey = result.details.match(/<summary>([^<]+)/)?.[1] || "unknown";
              coverage.details.set(detailKey, (coverage.details.get(detailKey) || 0) + 1);

              assert(result.strategy.includes({ speed: "快速落袋", balance: "稳妥多争", max: "争取上限" }[priority]), `Goal is not visible: ${key}`);
              assert(result.details.includes(priority === "speed" ? "签前核对清单" : priority === "balance" ? "协议、金额与证据" : "解除依据、2N 与证据"), `Wrong default detail: ${key}`);
              assert(!/NaN|undefined/.test(visible), `Broken text: ${key}`);
              if (moneyKind === "missing") assert(result.reference === "谈判参考", `Missing money must not create a money reference: ${key}`);
              if (moneyKind !== "missing") assert(result.reference !== "谈判参考", `Complete money must create a money reference: ${key}`);
              if (priority === "max" && protection !== "none") assert(result.route === "未签：单方解除风险评估", `Protected max route missing: ${key}`);
              if (!(priority === "max" && protection !== "none")) assert(result.route === "未签：协议核查与协商", `Unexpected risk route: ${key}`);

              const expectedSignals = [];
              if (protection !== "none") expectedSignals.push("法定特别保护");
              if (dateKind === "short") expectedSignals.push("通知到离职不足 30 天");
              if (locationKind === "beijing") expectedSignals.push("北京工作居住证");
              if (noteKind === "note") expectedSignals.push("特殊情况待核对");
              if (moneyKind === "below_n_plus_one") expectedSignals.push("公司方案低于 N+1 参考");
              for (const signal of expectedSignals) {
                if (!visible.includes(signal)) missingVisibleSignals.set(signal, (missingVisibleSignals.get(signal) || 0) + 1);
              }
            }
          }
        }
      }
    }
  }
}

const signed = evaluate({ status: "signed", protection: ["pregnancy"], reason: "discipline", priority: "max", numbers: { years: "8", months: "0", salary: "10000", offer: "90000", city: "北京" }, dates: { writtenDate: "2026-07-01", leaveDate: "2026-07-16" }, notes: "RSU" });
assert(signed.route === "已签字：履约复核", "Signed users must bypass every unsigned path");
assert(signed.strategy === "已签字：履约复核", "Signed result must not retain a pre-sign goal");

console.log(`Reachable-path audit passed: ${coverage.total} unsigned combinations + 1 signed shortcut.`);
console.log("Route coverage:", Object.fromEntries(coverage.routes));
console.log("Strategy coverage:", Object.fromEntries(coverage.strategies));
console.log("Default-detail coverage:", Object.fromEntries(coverage.details));
console.log("Signals absent from visible result content:", Object.fromEntries(missingVisibleSignals));
