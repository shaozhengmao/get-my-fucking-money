import fs from "node:fs";

const skill = fs.readFileSync(new URL("../SKILL.md", import.meta.url), "utf8");
const cases = fs.readFileSync(new URL("./v2-cases.md", import.meta.url), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
assert(frontmatter, "SKILL.md must start with YAML frontmatter.");
assert(/^name: get-my-fucking-money$/m.test(frontmatter[1]), "Skill name is invalid.");
assert(/^description: .+$/m.test(frontmatter[1]), "Skill description is required.");

for (const trigger of ["被裁员", "裁员赔偿", "N+1", "2N", "公司让我走", "HR 让我签离职协议", "协商解除", "PIP 被裁", "绩效不达标让我走", "离职补偿"]) {
  assert(frontmatter[1].includes(trigger), `Missing trigger phrase: ${trigger}`);
}

const requiredSections = [
  "## Web 决策契约",
  "## 状态分流",
  "### 已签协商离职协议：履约复核",
  "### 未签协商离职协议：协议核查与协商",
  "## 四类风险信号",
  "## 理由核查映射",
  "## 三个目标必须改变内容",
  "## 合规留痕",
  "## 固定文字应对卡",
];

for (const text of requiredSections) {
  assert(skill.includes(text), `Missing required section: ${text}`);
}

for (const heading of Array.from({ length: 9 }, (_, index) => `用例 ${index + 1}`)) {
  assert(cases.includes(heading), `Missing acceptance case: ${heading}`);
}

const requiredGuardrails = [
  "唯一主分流",
  "不自动等同 2N",
  "不自动等同代通知金",
  "不要仅凭裁员人数推导合法或违法",
  "没有签字不当然等于制度无效",
  "不回答“应该”或“不建议”下载",
  "已签协商离职协议硬规则",
  "不主动建议用户重新谈价",
  "同一事实因目标不同，至少改变",
];

for (const text of requiredGuardrails) {
  assert(skill.includes(text), `Missing safety guardrail: ${text}`);
}

const forbiddenRules = [
  "优先按 2N 路径评估",
  "我依法有权主张2N赔偿金",
  "绝对不能签",
  "一分不赔",
  "全部赔偿没了",
  "几乎必赢",
  "劳动仲裁完全免费",
  "尽快申请劳动仲裁",
  "全文截图或导出PDF",
  "不要批量收集",
  "仲裁费",
  "截图",
  "录屏",
  "录像",
];

for (const text of forbiddenRules) {
  assert(!skill.includes(text), `Unsafe or obsolete rule remains: ${text}`);
}

assert(skill.split("\n").length <= 300, "Skill should remain a concise Web adapter.");

console.log("Web-adapter regression passed: 9 acceptance cases and contract guardrails verified.");
