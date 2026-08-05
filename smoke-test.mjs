import fs from "node:fs";
import vm from "node:vm";

function createElement() {
  const classes = new Set();
  return {
    classList: {
      add(...names) { names.forEach((name) => classes.add(name)); },
      remove(...names) { names.forEach((name) => classes.delete(name)); },
      contains(name) { return classes.has(name); },
    },
    addEventListener() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    style: {},
    set disabled(value) {
      this._disabled = value;
    },
    get disabled() {
      return this._disabled;
    },
    set innerHTML(value) {
      this._innerHTML = value;
    },
    get innerHTML() {
      return this._innerHTML || "";
    },
    set textContent(value) {
      this._textContent = value;
    },
    get textContent() {
      return this._textContent || "";
    },
  };
}

const app = fs.readFileSync(new URL("./app.js", import.meta.url), "utf8");
const context = {
  document: {
    querySelector() {
      return createElement();
    },
  },
  localStorage: {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("MVP should not persist sensitive answers");
    },
    removeItem() {},
  },
};

vm.createContext(context);
vm.runInContext(app, context);

function assessScenario(scenario) {
  const result = vm.runInContext(`state.answers = ${JSON.stringify(scenario)}; JSON.stringify(assess());`, context);
  return JSON.parse(result);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const baseNumbers = { years: "3", months: "4", salary: "35000", city: "北京" };

const cases = [
  {
    name: "PIP + 待确认条款 + 通知不足 30 天",
    input: {
      protection: ["none"],
      status: "unsigned",
      reason: "performance",
      numbers: { ...baseNumbers, offer: "157500" },
      dates: { writtenDate: "2026-07-31", leaveDate: "2026-08-10", unusedLeave: "5" },
      market: "hard",
      priority: "max",
      agreement: ["personal", "settled"],
      notes: "PIP 没有培训，协议写个人原因。",
    },
    check(parsed) {
      assert(parsed.route === "未签：协议核查与协商", `Expected route 未签：协议核查与协商, got ${parsed.route}`);
      assert(parsed.n === 3.5, `Expected N 3.5 months, got ${parsed.n}`);
      assert(parsed.currentOfferMonths === 4.5, `Expected 4.5 offer months, got ${parsed.currentOfferMonths}`);
      assert(parsed.posture.label === "先审协议", `Expected posture 先审协议, got ${parsed.posture.label}`);
      assert(parsed.agreementWarnings.some((item) => item.includes("个人原因")), "Expected personal reason warning");
      assert(parsed.evidence.some((item) => item.includes("PIP")), "Expected PIP evidence item");
      assert(parsed.nextActions.some((item) => item.includes("不足 30 天")), "Expected notice gap action");
      assert(parsed.complianceWarnings.some((item) => item.includes("业务资料")), "Expected confidential materials boundary");
      assert(parsed.twoNReadiness.some((item) => item.includes("司龄只决定金额基数")), "Expected 2N threshold explanation");
      assert(parsed.localReminders.some((item) => item.includes("一年时效")), "Expected arbitration timing reminder");
      assert(parsed.pressurePlan.some((item) => item.includes("撕破脸") || item.includes("对抗状态")), "Expected pressure preparation");
      assert(parsed.priorityFocus.some(([title]) => title.includes("上限准备：先核解除依据")), "Expected upper-limit focus");
      assert(parsed.negotiationPackage.some((item) => item.includes("个税代扣方式")), "Expected tax detail in negotiation package");
      assert(parsed.commonQa.some(([question]) => question.includes("2N")), "Expected common QA");
      assert(parsed.strategy.title.includes("争取上限") && parsed.hrScript.includes("不确认签署协商解除"), "Expected upper-limit preparation strategy and HR script");
    },
  },
  {
    name: "普通裁员 + 快速找到下家 + 协议干净",
    input: {
      protection: ["none"],
      status: "unsigned",
      reason: "restructure",
      numbers: { years: "2", months: "0", salary: "30000", offer: "90000", city: "上海" },
      dates: { writtenDate: "2026-07-01", leaveDate: "2026-08-15", unusedLeave: "0" },
      market: "fast",
      priority: "speed",
      agreement: ["none"],
      notes: "",
    },
    check(parsed) {
      assert(parsed.route === "未签：协议核查与协商", `Expected 未签：协议核查与协商, got ${parsed.route}`);
      assert(parsed.posture.label === "常规谈判", `Expected 常规谈判, got ${parsed.posture.label}`);
      assert(parsed.negotiationReference.title === "N 与快速落袋参考", `Expected quick reference title, got ${parsed.negotiationReference.title}`);
      assert(parsed.negotiationReference.value.includes("N+1 参考"), "Expected N+1 reference instead of a single negotiation target");
      assert(parsed.strategy.title.includes("快速落袋") && parsed.priorityFocus.some(([title]) => title.includes("签前快速核对")), "Expected quick-settlement strategy and focus");
      assert(parsed.hrScript.includes("优先考虑协商解决"), "Expected fast-exit HR script");
      assert(parsed.negotiationPackage.some((item) => item.includes("现金补偿是第一项")), "Expected non-cash negotiation package");
    },
  },
  {
    name: "PIP 未签 + 找工作困难 + 未标记待确认条款",
    input: {
      protection: ["none"],
      status: "unsigned",
      reason: "performance",
      numbers: { years: "1", months: "6", salary: "40000", offer: "100000", city: "深圳" },
      dates: { writtenDate: "2026-07-01", leaveDate: "2026-08-10", unusedLeave: "3" },
      market: "hard",
      priority: "max",
      agreement: ["none"],
      notes: "",
    },
    check(parsed) {
      assert(parsed.route === "未签：协议核查与协商", `Expected 未签：协议核查与协商, got ${parsed.route}`);
      assert(parsed.posture.label === "常规谈判", `Expected 常规谈判, got ${parsed.posture.label}`);
      assert(parsed.strategy.title.includes("争取上限"), "Expected upper-limit strategy");
      assert(parsed.negotiationReference.title === "上限判断：先看证据", `Expected evidence-first reference, got ${parsed.negotiationReference.title}`);
      assert(parsed.negotiationReference.note.includes("不是报价目标"), "Expected conditional 2N explanation");
      assert(parsed.hrScript.includes("不确认签署协商解除"), "Expected upper-limit HR script");
    },
  },
  {
    name: "已签字/已离职：履约复核",
    input: {
      protection: ["none"],
      status: "signed",
      reason: "restructure",
      numbers: { years: "5", months: "0", salary: "25000", offer: "150000", city: "杭州" },
      dates: { writtenDate: "2026-07-01", leaveDate: "2026-07-31", unusedLeave: "2" },
      market: "fast",
      priority: "speed",
      agreement: ["none"],
      notes: "已经签了协议。",
    },
    check(parsed) {
      assert(parsed.route === "已签字：履约复核", `Expected signed route 已签字：履约复核, got ${parsed.route}`);
      assert(parsed.posture.label === "已签待审", `Expected 已签待审, got ${parsed.posture.label}`);
      assert(parsed.switchRules.some((item) => item.includes("履约争议")), "Expected signed fulfillment-only guidance");
      assert(parsed.priorityFocus.some(([title]) => title.includes("核对履约")), "Expected signed fulfillment focus");
      assert(parsed.hrScript.includes("已签协议") && parsed.hrScript.includes("未覆盖事项"), "Expected signed HR script");
      assert(parsed.twoNReadiness.some((item) => item.includes("已经签了")), "Expected signed 2N caution");
    },
  },
  {
    name: "法定特别保护 + 用户想快走",
    input: {
      protection: ["medical"],
      status: "unsigned",
      reason: "restructure",
      numbers: { years: "3", months: "0", salary: "30000", offer: "120000", city: "北京" },
      dates: { writtenDate: "2026-07-01", leaveDate: "2026-08-05", unusedLeave: "1" },
      market: "fast",
      priority: "speed",
      agreement: ["none"],
      notes: "医疗期内。",
    },
    check(parsed) {
      assert(parsed.route === "未签：协议核查与协商", `Expected protected fast-exit user to stay in collaboration, got ${parsed.route}`);
      assert(parsed.posture.label === "特别保护待核实", `Expected 特别保护待核实, got ${parsed.posture.label}`);
      assert(parsed.evidence.some((item) => item.includes("医疗期")), "Expected protection evidence");
      assert(parsed.twoNReadiness.some((item) => item.includes("法定特别保护")), "Expected protected 2N readiness");
      assert(parsed.hrScript.includes("法定保护情形"), "Expected protected-status HR script");
    },
  },
];

const hrScripts = [];

for (const testCase of cases) {
  const parsed = assessScenario(testCase.input);
  testCase.check(parsed);
  assert(parsed.dontActions.length === 2, "Expected exactly two scenario-specific do-not actions");
  hrScripts.push(parsed.hrScript);
}

assert(new Set(hrScripts).size === cases.length, "Expected scenario-specific HR scripts");
const reasonRouteInputs = ["restructure", "performance", "discipline", "no_reason"].map((reason) => ({
  protection: ["none"],
  status: "unsigned",
  reason,
  numbers: { years: "2", months: "0", salary: "30000", offer: "90000", city: "上海" },
  dates: { writtenDate: "2026-07-01", leaveDate: "2026-08-15", unusedLeave: "0" },
  market: "uncertain",
  priority: "balanced",
  agreement: ["none"],
  notes: "",
}));
const reasonRoutes = reasonRouteInputs.map((input) => assessScenario(input).route);
assert(reasonRoutes.every((route) => route === "未签：协议核查与协商"), "Company reason alone must not select the risk-assessment route");
assert(assessScenario({
  protection: ["none"], status: "unsigned", reason: "restructure",
  numbers: { years: "0", months: "6", salary: "10000", offer: "0", city: "上海" },
  dates: { writtenDate: "2026-07-01", leaveDate: "2026-08-15", unusedLeave: "0" },
  market: "normal", priority: "balance", agreement: ["none"], notes: "",
}).n === 1, "Six months of service must count as one compensation month");
assert(assessScenario({
  protection: ["pregnancy"], status: "unsigned", reason: "restructure",
  numbers: { years: "2", months: "0", salary: "30000", offer: "0", city: "上海" },
  dates: {}, market: "normal", priority: "max", agreement: ["none"], notes: "",
}).route === "未签：单方解除风险评估", "Protection plus an explicit maximum-claim preference must enter risk assessment");
const referenceBase = { protection: ["none"], status: "unsigned", reason: "restructure", numbers: { years: "2", months: "0", salary: "30000", offer: "0", city: "上海" }, dates: {}, priority: "balance", agreement: ["none"], notes: "" };
assert(assessScenario({ ...referenceBase, market: "normal" }).negotiationReference.value === assessScenario({ ...referenceBase, market: "hard" }).negotiationReference.value, "Job-market pressure must not raise the money reference");
assert(assessScenario({ ...referenceBase, market: "normal", notes: "有 RSU 未归属" }).criticalAlerts.some(([, title]) => title.includes("特殊情况")), "Special notes must create a non-truncated alert");
const goalCards = ["speed", "balance", "max"].map((priority) => assessScenario({ ...referenceBase, priority, market: "normal" }));
assert(goalCards[0].strategy.title.includes("快速落袋"), "Fast-exit users must receive a visible quick-settlement strategy");
assert(goalCards[1].strategy.title.includes("稳妥多争"), "Balanced users must receive a visible negotiation strategy");
assert(goalCards[2].strategy.title.includes("争取上限"), "Maximum-claim users must receive a visible upper-limit strategy");
assert(goalCards[2].nextActions[0].includes("书面明确解除类型"), "Maximum-claim users must start with termination-basis verification");
assert(goalCards.every((card) => !card.hrScript.includes("我会参考 N =")), "HR scripts must not disclose internal compensation reference ranges");
assert(app.includes('["years", "在本公司司龄（年）"') && app.includes('["months", "不足一年部分（月）"'), "Expected separate years and months tenure inputs");
assert(app.includes('class="output-section situation-section"'), "Expected a dedicated current-status section");
assert(app.includes('id="copyScriptBtn"'), "Expected a copyable HR script section");
assert(app.includes('class="output-section qa-card"'), "Expected a dedicated QA section");
assert(!app.includes('class="path-grid"'), "Expected old route overview to be removed from the rendered result");
assert(app.includes("金额均按税前参考"), "Expected an explicit pre-tax display notice");
const nextHandler = app.slice(app.indexOf('nextBtn.addEventListener("click"'));
assert(nextHandler.includes('state.current === 0 && state.answers.status === "signed"'), "Expected signed users to receive an immediate result after status selection");
assert(app.includes("const questionSequence") && app.includes("questions[1], // status"), "Expected status to be the first question in the decision flow");
assert(app.includes("signedShortcut ? questionSequence.slice(0, 1) : questionSequence"), "Expected the sidebar to follow the reordered flow");
const signedMarkup = app.slice(app.indexOf("function renderSignedResult"), app.indexOf("function renderResult"));
assert(signedMarkup.includes("留存已签协议") && signedMarkup.includes("补偿是否到账") && signedMarkup.includes("离职证明是否拿到"), "Expected a fulfillment checklist for signed users");
assert(!signedMarkup.includes("常见问题") && !signedMarkup.includes("2N 判断"), "Expected signed users to avoid irrelevant negotiation content");
assert(signedMarkup.includes("到期未付或未履行时怎么办") && !signedMarkup.includes("催履约") && !signedMarkup.includes("复制给 HR 的履约核对话术"), "Expected signed users to receive no HR copy");

console.log(`smoke test passed: ${cases.length} scenarios`);
