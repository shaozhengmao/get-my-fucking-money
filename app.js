const questions = [
  {
    id: "protection",
    title: "有没有法定特别保护情形",
    help: "这些情形会限制公司按部分理由解除，但不等于绝对不能解除。拿不准时写在最后的特殊情况里。",
    type: "single",
    options: [
      ["pregnancy", "孕期/产期/哺乳期", "保留能证明所处期间的材料。"],
      ["medical", "法定医疗期内", "不是普通请病假，须属于规定医疗期。"],
      ["injury", "已认定工伤或职业病，并可能影响劳动能力", "保留工伤认定、劳动能力鉴定等材料。"],
      ["retirement", "本单位满 15 年且距法定退休年龄不足 5 年", "核对本单位工龄和法定退休年龄。"],
      ["none", "以上都没有", "继续按一般裁员路径判断。"],
    ],
  },
  {
    id: "status",
    title: "现在走到哪一步了",
    help: "签没签字，比公司给了多少钱更关键。",
    type: "single",
    options: [
      ["unsigned", "未签字", "无论刚被谈还是拿到文件，谈判和证据窗口都还在。"],
      ["signed", "已签字或已离职", "重点转为履约：钱是否到账、社保和离职证明是否兑现。"],
    ],
  },
  {
    id: "reason",
    title: "公司给你的理由是什么",
    help: "理由只决定证据核查方向，不代表公司一定违法，也不直接决定 2N。",
    type: "single",
    options: [
      ["restructure", "业务调整/架构调整/裁员", "常见协商解除包装。"],
      ["performance", "绩效不达标/PIP/不能胜任", "要看是否有培训或调岗。"],
      ["discipline", "违反制度/严重违纪", "要看制度公示和违规证据。"],
      ["no_reason", "没说清楚", "事实越模糊，越要让对方书面化。"],
    ],
  },
  {
    id: "numbers",
    title: "算钱需要这几个数",
    help: "本工具只按税前金额做参考。正式谈判前核对近 12 个月平均工资、当地封顶基数，以及公司逐项代扣税说明。",
    type: "fields",
    fields: [
      ["years", "在本公司司龄（年）", "number", "例如 8", true],
      ["months", "不足一年部分（月）", "number", "例如 5", true],
      ["salary", "月均税前工资（元）", "number", "例如 35000", true],
      ["offer", "公司书面方案：补偿总额（税前，元）", "number", "例如 HR 书面方案为 157500；不清楚可空"],
      ["city", "所在城市", "text", "例如 北京"],
    ],
  },
  {
    id: "dates",
    title: "通知和离职日期",
    help: "通知日期和离职日期用于核对时间安排。没有书面通知时，通知日期填首次口头通知日。",
    type: "fields",
    fields: [
      ["writtenDate", "通知日期", "date", "", true],
      ["leaveDate", "公司要求离职日期", "date", "", true],
      ["unusedLeave", "未休年假（天）", "number", "不清楚可空"],
    ],
  },
  {
    id: "market",
    title: "你接下来找工作的压力",
    help: "这是现实约束，不决定法律结果；它和上一步目标一起决定你能承受多长的谈判和对抗。",
    type: "single",
    options: [
      ["fast", "能比较快找到下家", "现金快速落袋更有价值。"],
      ["normal", "不确定，可能需要 1-3 个月", "适合谈一个更好的折中价。"],
      ["hard", "短期很难找到", "更需要拉高补偿和社保缓冲。"],
      ["unknown", "现在没精力判断", "先保护证据和谈判空间。"],
    ],
  },
  {
    id: "priority",
    title: "你的目标是什么",
    help: "这是你想优先得到的结果：速度、折中，还是尽量争取上限。请选择时一起考虑现金流和找工作难度。",
    type: "single",
    options: [
      ["speed", "尽快结束，拿钱走人", "适合方案已接近合理时。"],
      ["balance", "多争一些，但不想耗太久", "MVP 默认推荐路线。"],
      ["max", "尽可能争取上限", "要接受时间、证据和情绪成本。"],
    ],
  },
  {
    id: "agreement",
    title: "协议里有哪些内容需要确认",
    help: "先看手里的协议；这些表述本身可能正常，关键看事实、结算覆盖范围和限制后果。还没拿到完整协议可选暂时没看到。",
    type: "multi",
    options: [
      ["personal", "个人原因/主动离职", "先确认是否符合事实；公司提出裁员时不应被写成个人主动离职。"],
      ["settled", "双方再无争议", "常见结算表述；确认覆盖哪些项目，未列项目是否被排除。"],
      ["all_paid", "补偿已全部结清", "常见结算表述；要求工资、奖金、年假、社保等逐项列明并核对。"],
      ["confidential", "保密/违约金/不得仲裁", "可能是正常条款；核对保密范围、违约金额、期限和限制后果。"],
      ["none", "暂时没看到这些", "仍要拿到完整协议后再签。"],
    ],
  },
  {
    id: "notes",
    title: "还有没有特殊情况",
    help: "比如竞业、RSU/期权、北京工作居住证、HR 威胁、已签“再无争议”。",
    type: "textarea",
  },
];

// Status is the true flow switch; agreement review is shown in the unsigned result card.
const questionSequence = [
  questions[1], // status
  questions[0], // legal protection
  questions[2], // company reason
  questions[6], // user priority
  questions[4], // dates
  questions[3], // money
  questions[8], // special notes
];

const state = {
  current: 0,
  answers: {},
};

const form = document.querySelector("#wizardForm");
const result = document.querySelector("#result");
const questionTitle = document.querySelector("#questionTitle");
const questionHelp = document.querySelector("#questionHelp");
const questionKicker = document.querySelector("#questionKicker");
const questionBody = document.querySelector("#questionBody");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const progressLabel = document.querySelector("#progressLabel");
const progressBar = document.querySelector("#progressBar");
const stageHint = document.querySelector("#stageHint");
const stepsNav = document.querySelector("#stepsNav");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderSteps() {
  const signedShortcut = state.answers.status === "signed";
  const visibleQuestions = signedShortcut ? questionSequence.slice(0, 1) : questionSequence;
  const isResult = form.classList.contains("hidden");
  stepsNav.innerHTML = visibleQuestions
    .map((q, index) => {
      const status = isResult || index < state.current ? "done" : index === state.current ? "active" : "";
      return `<div class="step-dot ${status}" data-index="${index + 1}">${q.title}</div>`;
    })
    .join("");
}

function renderQuestion() {
  const q = questionSequence[state.current];
  result.classList.add("hidden");
  form.classList.remove("hidden");
  questionKicker.textContent = `第 ${state.current + 1} 题`;
  questionTitle.textContent = q.title;
  questionHelp.textContent = q.help;
  progressLabel.textContent = `${state.current} / ${questionSequence.length}`;
  progressBar.style.width = `${(state.current / questionSequence.length) * 100}%`;
  stageHint.textContent = state.current < 3 ? "先判断风险和谈判空间。" : "开始形成金额和路线建议。";
  prevBtn.disabled = state.current === 0;
  nextBtn.textContent = state.current === questionSequence.length - 1 ? "生成应对卡" : "下一步";

  if (q.type === "single" || q.type === "multi") renderOptions(q);
  if (q.type === "goal") renderGoal(q);
  if (q.type === "fields") renderFields(q);
  if (q.type === "textarea") renderTextarea(q);
  renderSteps();
}

function renderOptions(q) {
  const selected = state.answers[q.id] || (q.type === "multi" ? [] : "");
  questionBody.innerHTML = `<div class="option-grid">${q.options
    .map(([value, label, hint]) => {
      const checked = q.type === "multi" ? selected.includes(value) : selected === value;
      return `
        <label class="option">
          <input type="${q.type === "multi" ? "checkbox" : "radio"}" name="${q.id}" value="${value}" ${checked ? "checked" : ""} />
          <span><strong>${label}</strong>${hint}</span>
        </label>`;
    })
    .join("")}</div>`;
}

function renderGoal(q) {
  const values = state.answers.priority || {};
  const selectedGoal = values.goal || "";
  const selectedPressure = values.pressure || "";
  const renderGroup = (name, title, options, selected) => `
    <div class="goal-group">
      <h3>${title}</h3>
      <div class="option-grid">${options.map(([value, label, hint]) => `
        <label class="option">
          <input type="radio" name="${name}" value="${value}" ${selected === value ? "checked" : ""} />
          <span><strong>${label}</strong>${hint}</span>
        </label>`).join("")}</div>
    </div>`;
  questionBody.innerHTML = renderGroup("goal", "你的目标", q.options, selectedGoal)
    + renderGroup("pressure", q.pressureTitle, q.pressureOptions, selectedPressure);
}

function renderFields(q) {
  const values = state.answers[q.id] || {};
  questionBody.innerHTML = `<div class="field-grid">${q.fields
    .map(([name, label, type, placeholder, required]) => `
      <div class="field">
        <label for="${name}">${label}</label>
        <input id="${name}" name="${name}" type="${type}" value="${escapeHtml(values[name] || "")}" placeholder="${escapeHtml(placeholder)}" ${required ? "required aria-required=\"true\"" : ""} ${type === "number" ? "min=\"0\"" : ""} />
      </div>`)
    .join("")}</div>`;
}

function renderTextarea(q) {
  questionBody.innerHTML = `
    <div class="field full">
      <label for="notes">特殊情况</label>
      <textarea id="notes" name="notes" placeholder="把你觉得不对劲、担心、拿不准的地方写下来。">${escapeHtml(state.answers[q.id] || "")}</textarea>
    </div>`;
}

function saveCurrentAnswer() {
  const q = questionSequence[state.current];
  if (q.type === "single") {
    const checked = questionBody.querySelector("input:checked");
    state.answers[q.id] = checked ? checked.value : "";
  }
  if (q.type === "goal") {
    state.answers.priority = {
      goal: questionBody.querySelector('[name="goal"]:checked')?.value || "",
      pressure: questionBody.querySelector('[name="pressure"]:checked')?.value || "",
    };
    state.answers.market = state.answers.priority.pressure;
  }
  if (q.type === "multi") {
    const checked = [...questionBody.querySelectorAll("input:checked")].map((item) => item.value);
    state.answers[q.id] = checked.includes("none") && checked.length > 1 ? checked.filter((x) => x !== "none") : checked;
  }
  if (q.type === "fields") {
    state.answers[q.id] = {};
    q.fields.forEach(([name]) => {
      state.answers[q.id][name] = questionBody.querySelector(`[name="${name}"]`).value;
    });
  }
  if (q.type === "textarea") {
    state.answers[q.id] = questionBody.querySelector("textarea").value;
  }
}

function validateCurrentQuestion() {
  const q = questionSequence[state.current];
  if (q.type !== "fields") return true;

  const values = {};
  for (const [name, label, , , required] of q.fields) {
    const input = questionBody.querySelector(`[name="${name}"]`);
    input.setCustomValidity("");
    values[name] = input.value.trim();
    if (required && !values[name]) {
      input.setCustomValidity(`请填写${label}`);
      input.reportValidity();
      return false;
    }
  }

  if (q.id === "dates" && values.writtenDate && values.leaveDate && values.leaveDate < values.writtenDate) {
    const leaveInput = questionBody.querySelector('[name="leaveDate"]');
    leaveInput.setCustomValidity("离职日期不能早于通知日期");
    leaveInput.reportValidity();
    return false;
  }
  return true;
}

function compensationMonths(rawYears, rawMonths) {
  const yearsInput = Number(rawYears || 0);
  const monthsInput = Number(rawMonths || 0);
  if (!Number.isFinite(yearsInput) || !Number.isFinite(monthsInput) || yearsInput < 0 || monthsInput < 0) return 0;
  const totalMonths = yearsInput * 12 + monthsInput;
  if (!totalMonths) return 0;
  const years = Math.floor(totalMonths / 12);
  const rem = totalMonths % 12;
  return years + (rem === 0 ? 0 : rem < 6 ? 0.5 : 1);
}

function money(value) {
  return Number(value || 0).toLocaleString("zh-CN", { maximumFractionDigits: 0 });
}

function daysBetween(start, end) {
  if (!start || !end) return null;
  const delta = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(delta / 86400000);
}

function assess() {
  const a = state.answers;
  const n = compensationMonths(a.numbers?.years, a.numbers?.months);
  const salary = Number(a.numbers?.salary || 0);
  const currentOffer = Number(a.numbers?.offer || 0);
  const currentOfferMonths = salary ? currentOffer / salary : 0;
  const baseline = (n + 1) * salary;
  const twoN = 2 * n * salary;
  const leavePay = Number(a.dates?.unusedLeave || 0) * (salary / 21.75) * 2;
  const noticeGap = daysBetween(a.dates?.writtenDate || a.dates?.talkDate, a.dates?.leaveDate);
  const protectionValue = Array.isArray(a.protection) ? a.protection[0] : a.protection;
  const protection = protectionValue && protectionValue !== "none" ? [protectionValue] : [];
  const agreementRisks = (a.agreement || []).filter((x) => x !== "none");
  const reason = a.reason;
  const signed = a.status === "signed";
  const city = a.numbers?.city || "";
  const priority = typeof a.priority === "string" ? a.priority : a.priority?.goal || "balance";
  const market = a.market || "normal";
  const notes = (a.notes || "").trim();
  // The stated reason selects an evidence checklist; it is not evidence of an unlawful termination by itself.
  const strongReasons = protection.length > 0;
  const hasNoticeIssue = noticeGap !== null && noticeGap < 30;
  const hasAgreementRisk = agreementRisks.length > 0;
  const offerGap = currentOffer ? Math.max(0, baseline - currentOffer) : 0;

  const posture = assessPosture({ strongReasons, hasNoticeIssue, signed, hasAgreementRisk, protection });

  const fastMode = priority === "speed";
  const strategy = buildStrategy(priority, signed);
  let route = "未签：协议核查与协商";
  let recommendation = strategy.recommendation;
  if (priority === "max" && !signed && strongReasons) {
    route = "未签：单方解除风险评估";
  }
  if (signed) {
    route = "已签字：履约复核";
    recommendation = "你已签字或离职，可操作空间通常不多。下一步只盯承诺是否兑现：赔偿金是否按时到账、社保公积金和离职证明是否办妥，以及是否有未覆盖权益。";
  }

  const negotiationReference = buildNegotiationReference({ route, fastMode, n, salary, currentOfferMonths, currentOffer, baseline, twoN, strongReasons, market, priority, hasAgreementRisk });

  return {
    n,
    salary,
    city,
    currentOffer,
    currentOfferMonths,
    baseline,
    twoN,
    leavePay,
    noticeGap,
    hasNoticeIssue,
    offerGap,
    posture,
    route,
    strategy,
    recommendation,
    signed,
    protection,
    agreementRisks,
    reason,
    negotiationReference,
    nextActions: buildNextActions({ priority, reason, signed, protection, agreementRisks, hasNoticeIssue, city, notes }),
    evidence: buildEvidenceList({ reason, protection, city }),
    complianceWarnings: buildComplianceWarnings({ reason, city }),
    agreementWarnings: buildAgreementWarnings(agreementRisks),
    twoNReadiness: buildTwoNReadiness({ n, reason, signed, protection, hasNoticeIssue, strongReasons }),
    localReminders: buildLocalReminders({ city }),
    pressurePlan: buildPressurePlan({ route, reason, signed }),
    switchRules: buildSwitchRules({ route, fastMode, hasAgreementRisk, signed, strongReasons, market }),
    priorityFocus: buildPriorityFocus({ priority, route, signed, protection, agreementRisks, hasNoticeIssue, reason, offerGap, market, city, notes }),
    criticalAlerts: buildCriticalAlerts({ protection, hasNoticeIssue, offerGap, notes }),
    dontActions: buildDontActions({ priority, signed, agreementRisks, reason }),
    negotiationPackage: buildNegotiationPackage({ route, fastMode, signed, market, city, leavePay, agreementRisks }),
    commonQa: buildCommonQa(),
    hrScript: buildHrScript({ priority, route, fastMode, reason, signed, hasAgreementRisk, hasNoticeIssue, protection, negotiationReference, city }),
  };
}

function buildStrategy(priority, signed) {
  if (signed) return { label: "已签后的履约复核", title: "已签字：履约复核", recommendation: "" };
  return {
    speed: {
      label: "你的目标：快速落袋",
      title: "快速落袋：签前快速核对",
      recommendation: "方案可以尽快落袋，但先把金额、付款日、离职原因、社保和离职证明写清楚，再决定是否签字。",
    },
    max: {
      label: "你的目标：争取上限",
      title: "争取上限：先验证解除依据",
      recommendation: "先不把 2N 当成报价目标。要求公司书面明确解除类型和依据，核对证据与对抗成本后，再决定协商还是进一步行动。",
    },
    balance: {
      label: "你的目标：稳妥多争",
      title: "稳妥多争：先拿到书面明细",
      recommendation: "先把补偿、工资奖金、年假、社保和协议覆盖范围谈清楚，再判断哪些项目值得继续争取。",
    },
  }[priority] || {
    label: "你的目标：稳妥多争",
    title: "稳妥多争：先拿到书面明细",
    recommendation: "先把补偿、工资奖金、年假、社保和协议覆盖范围谈清楚，再判断哪些项目值得继续争取。",
  };
}

function buildDontActions({ priority, signed, agreementRisks, reason }) {
  const items = [];
  if (signed) {
    items.push("不要默认已签协议还能按未签状态追价；先核对是否有未覆盖权益或公司未履行的承诺。");
  } else if (priority === "max") {
    items.push("在公司未书面说明解除类型和依据前，不确认协商解除，也不要主动写个人原因离职。");
  } else if (priority === "speed") {
    items.push("可以尽快签，但金额、付款日、离职原因、社保截止月和离职证明未书面确认前，不要先口头承诺离职。");
  } else if (agreementRisks.length) {
    items.push("不要在没核对事实、结算覆盖范围和限制后果前签字；这些表述常见，但不能只看金额。");
  } else {
    items.push("不要在拿到书面解除依据和完整协议前，口头确认离职或写“个人原因离职”。");
  }
  items.push("不要删除、篡改或不当带走公司资料；遵守公司制度、保密、数据安全和个人隐私要求，只在合规边界内保留与你本人劳动权益直接相关的材料。");
  return items;
}

function buildNegotiationPackage({ route, fastMode, signed, market, city, leavePay, agreementRisks }) {
  if (signed) {
    return [
      "已签后重点不是重新报高价，而是逐项核对补偿、工资奖金、年假、社保和离职证明是否已兑现。",
      "公司拖延付款或临时加条件时，记录沟通并要求书面确认，不要只接受口头承诺。",
    ];
  }

  const items = [
    "先守住性质和书面明细：不写个人原因离职；要求把补偿、工资、奖金、年假、社保、公积金分别列出税前金额、付款日和个税代扣方式。",
    "现金补偿是第一项，但不是唯一项。公司说现金没有空间时，继续问在职缓冲期、离职日期、社保缴纳截止月、付款速度、离职证明和补偿明细附件能否交换。",
    `未休年假${leavePay ? `粗估约 ${money(leavePay)} 元，` : "、调休、已完成但未结算的奖金、"}不要被“补偿总额”一句话打包吞掉，要单列处理。`,
  ];
  if (market === "hard") {
    items.push(`你短期找工作压力较大，可把“多保留一到两个月在职/社保缓冲、明确付款日”与现金补偿一起谈${city.includes("北京") ? "，并同步核对工作居住证衔接" : ""}。`);
  } else {
    items.push("如果你更看重尽快入职下家，可用确定付款日、协议干净、社保衔接和离职证明，交换不继续拉长谈判。 ");
  }
  if (agreementRisks.length) {
    items.push("协议有待确认条款时，先拿到书面解释或补充明细；金额变高不替代对事实、覆盖范围和限制后果的核对。");
  }
  if (route === "未签：单方解除风险评估") {
    items.push("不要把 N+3、N+5 当默认报价。先用解除依据和证据判断风险；若要以确定性换方案，也把上述非现金条件一并写进协议。 ");
  } else if (fastMode) {
    items.push("你偏向尽快结束时，优先交换确定付款日、协议干净、社保衔接和离职证明，不用把谈判拖成长期对抗。");
  }
  return items;
}

function assessPosture({ strongReasons, hasNoticeIssue, signed, hasAgreementRisk, protection }) {
  if (signed) {
    return {
      label: "已签待审",
      className: "risk-mid",
      note: "重点不是继续喊 2N，而是先看协议是否堵死差价、是否还有未覆盖权益或补救空间。",
    };
  }
  if (hasAgreementRisk) {
    return {
      label: "先审协议",
      className: "risk-mid",
      note: "当前需要把事实、覆盖项目和限制范围核对清楚；模板不一定能改，但可争取补充确认或明细附件。",
    };
  }
  if (protection.length) {
    return {
      label: "特别保护待核实",
      className: "risk-mid",
      note: "你标记了法定特别保护情形，先核对证明材料和解除依据；这不是自动获得 2N。",
    };
  }
  if (strongReasons || hasNoticeIssue) {
    return {
      label: "先核查证据",
      className: "risk-mid",
      note: "当前有需要核查的信号，但理由名称本身不等于违法；先让公司书面化并补齐证据，再决定协商或进一步行动。",
    };
  }
  return {
    label: "常规谈判",
    className: "risk-mid",
    note: "暂时没有明显强红线，重点看金额、协议干净程度、社保衔接和你找工作的现实压力。",
  };
}

function buildNegotiationReference({ route, fastMode, n, salary, currentOfferMonths, currentOffer, baseline, twoN, strongReasons, market, priority, hasAgreementRisk }) {
  if (!n || !salary) {
    return {
      title: "谈判参考",
      value: "先补齐司龄和工资",
      note: "缺少司龄或 12 个月平均税前工资时，不适合给金额判断。先把数据核准，再看协议条款。",
      stance: "补信息",
    };
  }

  const nPlusOneMonths = n + 1;
  const twoNMonths = 2 * n;
  const formatMonthsMoney = (months, amount) => `${months} 个月 / ${money(amount)} 元`;
  const currentText = currentOffer ? `公司当前方案约 ${currentOfferMonths.toFixed(1)} 个月工资。` : "公司当前方案金额还没填。";

  if (route === "已签字：履约复核") {
    return {
      title: "落袋复核",
      value: currentOffer ? `${money(currentOffer)} 元` : "按已签协议复核",
      note: `${currentText} 已签后不建议再引导用户继续追差价，优先核对付款、离职证明、社保、年假、奖金和是否存在未覆盖事项。`,
      stance: "复核履行",
    };
  }

  if (fastMode && route === "未签：协议核查与协商") {
    return {
      title: "N 与快速落袋参考",
      value: `N = ${n} 个月；N+1 参考：${formatMonthsMoney(nPlusOneMonths, baseline)}`,
      note: `${currentText} 如果方案接近或高于 N+1，重点转为协议是否干净、钱何时到账、社保和离职证明怎么写；不是继续诱导用户追高。`,
      stance: "确认条款",
    };
  }

  if (priority === "max" && route !== "已签字：履约复核") {
    return {
      title: "上限判断：先看证据",
      value: `N = ${n} 个月；2N 理论金额：${formatMonthsMoney(twoNMonths, twoN)}`,
      note: `${currentText} 2N 只在违法解除/终止等条件成立时讨论，不是报价目标。先核对解除依据、证据、当地口径和对抗成本。`,
      stance: "证据优先",
    };
  }

  const upperMonths = n + 2;
  const upperMoney = upperMonths * salary;
  return {
    title: hasAgreementRisk ? "N 与条款优先" : "N 与协商参考区间",
    value: `N = ${n} 个月；${formatMonthsMoney(nPlusOneMonths, baseline)} ～ ${formatMonthsMoney(upperMonths, upperMoney)}`,
      note: `${currentText} 这个区间只是谈判参照，不是产品替用户定价。最终要看协议条款、证据强弱、找工作压力和当地处理口径。`,
    stance: hasAgreementRisk ? "协议优先" : "区间参考",
  };
}

function reasonText(reason) {
  return {
    restructure: "业务调整类通常更适合先谈协商解除，不要主动写个人原因离职。",
    performance: "绩效/PIP 类要重点追问岗位标准、培训或调岗、再次考核这三件事。",
    discipline: "违纪类要让公司拿出制度文本、公示记录和违规证据。",
    no_reason: "理由不清时，不要替公司补理由，要求对方书面说明。",
  }[reason] || "先让公司把解除理由书面化。";
}

function buildAgreementWarnings(risks) {
  if (!risks.length) {
    return [
      "事实表述：离职原因应与实际情况一致，不要把公司提出的裁员写成个人主动离职。",
      "结算范围：逐项核对补偿、工资、奖金、未休年假、社保公积金、竞业和股权是否覆盖。",
      "收口表述：看到“双方再无争议”“全部结清”时，先确认未列项目是否被排除。",
      "限制条款：核对保密、违约金、不得仲裁的对象、期限、金额和实际后果。",
    ];
  }
  const map = {
    personal: "事实表述需确认：“个人原因/主动离职”只有在确实由你主动提出时才准确；公司提出裁员时，应要求改为真实原因或补充书面说明。",
    settled: "结算范围需确认：“双方再无争议”是常见收口表述，但要先列清补偿、工资、奖金、年假、社保等项目，确认未列项目是否排除。",
    all_paid: "结算范围需确认：“全部结清”要逐项对应工资、奖金、未休年假、社保、公积金、竞业和股权，不能只看一个总额。",
    confidential: "限制条款需看具体范围：保密、违约金、不得仲裁可能常见，但要核对对象、期限、金额和实际后果，不能笼统判断有效或无效。",
  };
  return risks.map((risk) => map[risk]).filter(Boolean);
}

function buildTwoNReadiness({ n, reason, signed, protection, hasNoticeIssue, strongReasons }) {
  const items = [
    `司龄只决定金额基数，不决定能不能要 2N。比如工作 2 年，N 通常按 2 个月算，2N 理论金额约是 4 个月工资；但能不能主张 2N，关键看公司是否违法解除/终止。`,
  ];
  if (signed) {
    items.push("已经签了协商解除或离职协议后，通常很难再按未签状态直接主张 2N。先看协议是否有争议放弃、全部结清、个人原因等条款。");
  } else {
    items.push("更接近 2N 的典型入口：公司单方解除且理由/程序站不住脚，或者触发孕期、法定医疗期、法定工伤/职业病保护、临退等特别保护情形。");
    items.push("如果你签了协商解除，一般就变成双方谈好的离职方案；想争取 2N 时，不要急着签协商解除。");
  }
  if (protection.length) {
    items.push("你标记了法定特别保护情形，应把对应证明材料作为 2N 评估的第一优先级。");
  } else if (reason === "performance") {
    items.push("绩效/PIP 场景下，重点看岗位标准、培训或调岗、再次考核是否完整；缺这些，才更像可争取 2N 的证据方向。");
  } else if (reason === "discipline") {
    items.push("违纪解除场景下，重点看制度是否有效公示、事实证据是否充分、处理流程是否合规。");
  } else if (hasNoticeIssue) {
    items.push("通知不足 30 天更多对应代通知金核查，不等于自动 2N，但可作为谈判项。");
  } else if (!strongReasons) {
    items.push("目前信息更像普通协商解除/裁员谈判，2N 主张基础还不明显。");
  }
  return items;
}

function buildLocalReminders({ city }) {
  const area = city ? `${city}当地` : "当地";
  return [
    `不同城市、仲裁委、法院对证据强弱、绩效解除、调岗降薪、加班费、封顶基数等问题的口径可能不同。正式行动前，建议咨询${area}劳动法律师、12333 或 12348。`,
    "劳动争议仲裁通常要注意一年时效；但从哪天起算、是否中断、是否另有特殊事项，要结合事实和当地机构口径确认。",
    "如果已经过了几周仍谈不动，至少先咨询当地仲裁窗口或律师，避免因为一直等 HR 而错过关键时间点。",
  ];
}

function buildPressurePlan({ route, reason, signed }) {
  if (signed) {
    return [
      "已签后重点转向履行：付款时间、离职证明、社保公积金、未覆盖权益。不要再被口头安抚拖住，所有承诺都要书面化。",
      "如果公司拖延付款或临时加条件，记录每一次沟通时间、对象、内容和对方要求。",
    ];
  }
  const items = [
    "如果后续转向单方解除风险评估，基本意味着和公司进入对抗状态。公司可能用限时签约、断权限、绩效污名、背调压力、离职证明措辞、社保断缴等方式施压。",
    "应对原则：不吵架、不威胁、不写个人原因、不口头承诺；所有关键沟通转成文字记录。",
    "遇到“今天不签就没有方案”“不配合就按违纪处理”“影响背调”等说法，记录原话、时间、地点、参与人，要求对方书面说明。",
    "心理准备：争 2N 可能持续数月，消耗时间和情绪。要提前想清楚现金流、找工作计划、家人支持和可接受的和解线。",
  ];
  if (reason === "performance") {
    items.push("PIP/绩效场景下，不要拒绝沟通或拒绝工作安排；可以参与，但对不认可内容用文字保留异议。");
  }
  if (reason === "discipline") {
    items.push("违纪场景下，不要越权下载或带走资料，避免公司把焦点从解除合法性转向新的处分理由。");
  }
  if (route !== "未签：单方解除风险评估") {
    items.unshift("即使你倾向协商，也要预判公司施压手段；准备好证据，谈判才不会被节奏带走。");
  }
  return items;
}

function buildEvidenceList({ reason, protection, city }) {
  const base = [
    "劳动合同、续签记录、岗位说明和入职材料",
    "近 12 个月工资流水、奖金/绩效发放记录、社保公积金缴纳记录",
    "HR 或 Leader 通知裁员的聊天记录、邮件、会议纪要和录音线索",
    "公司给出的方案、解除通知、协商解除协议和离职证明草稿",
    "与你本人相关的考勤记录、加班申请、调休余额、未休年假余额和请假审批记录",
  ];
  if (reason === "performance") {
    base.push("绩效目标、绩效评分、PIP 通知、培训/调岗安排、复盘反馈和考核结果");
  }
  if (reason === "discipline") {
    base.push("员工手册、制度公示记录、违规事实证据、处分流程和申辩记录");
  }
  if (reason === "restructure" || reason === "no_reason") {
    base.push("架构调整公告、团队裁撤通知、岗位取消证据、同岗人员去留情况");
  }
  if (protection.length) {
    base.push("孕期/法定医疗期/工伤或职业病/临退等特别保护的证明材料，优先保存原件和官方记录");
  }
  if (city.includes("北京")) {
    base.push("北京工作居住证、社保连续缴纳记录和证件续期节点");
  }
  return base;
}

function buildComplianceWarnings({ reason, city }) {
  const warnings = [
    "只在公司制度、保密、数据安全和个人隐私边界内，保留与你本人劳动权益直接相关的材料。",
    "公司业务资料、客户数据、同事个人信息、未公开产品资料或明显涉密文件可能带来额外风险，不要把它们与个人权益材料混为一谈。",
    "如果权限即将被收回，先向公司书面索要与你本人有关的材料；拿不准材料边界时，先咨询专业人士。",
  ];
  if (reason === "discipline") warnings.push("如果公司以违纪解除，更要避免任何可能被理解为违反制度的材料处理方式。");
  if (city.includes("北京")) {
    warnings.push("北京工作居住证、社保连续性、离职日期和社保缴纳截止月属于个人权益材料，可以优先留痕。");
  }
  return warnings;
}

function buildNextActions({ priority, reason, signed, protection, agreementRisks, hasNoticeIssue, city, notes }) {
  const actions = [];
  if (!signed && priority === "max") {
    actions.push("今天先要求公司书面明确解除类型、解除理由、通知日期、离职日期和制度/事实依据，不先确认协商解除。");
  } else if (agreementRisks.length) {
    actions.push("先逐条核对协议原文，重点标出离职原因、争议放弃、全部结清和付款时间。");
  } else if (!signed) {
    actions.push("让公司把解除理由、补偿构成、离职日期、社保截止月和离职证明措辞发书面版。");
  } else {
    actions.push("先复核已签协议是否覆盖未休年假、奖金、工资、社保和其他未结权益。");
  }
  if (!signed && (priority === "max" || protection.length || reason === "performance" || reason === "discipline")) actions.push("今天咨询当地劳动律师、12333、12348 或人社部门，确认解除依据、时效和证据留存方式。");
  if (reason === "restructure") actions.push("业务调整场景先核对岗位是否真实取消、团队是否实际裁撤，并在合规边界内保留相关书面材料。");
  if (reason === "no_reason") actions.push("理由不明时先要求公司书面说明解除依据，不替公司补理由，也不要先写个人原因离职。");
  if (reason === "performance") actions.push("今天先追问 PIP 的岗位标准、培训安排、调岗记录和再次考核证据。");
  if (reason === "discipline") actions.push("今天先要求公司指出具体违反哪条制度，并保存制度公示和知情确认记录。");
  if (protection.length) actions.push("把法定特别保护的证明材料放到第一优先级，不要只围绕普通 N+1 谈。");
  if (hasNoticeIssue) actions.push("通知到离职不足 30 天，单独核查代通知金，不要让它被打包吞掉。");
  if (city.includes("北京")) actions.push("如果有北京工作居住证，把社保不断缴和离职日期延后作为谈判项。");
  if (notes) actions.push("你填写了特殊情况；把对应协议、通知和沟通记录单独留存，涉及竞业、股权、证件或施压时优先咨询专业人士。");
  actions.push(priority === "max"
    ? "把通知、协议、绩效/违纪材料和沟通记录按时间顺序留存；材料处理遵守公司制度、保密和数据安全要求。"
    : "要求 HR 按项目列明税前金额、付款日期和个税代扣方式；把所有沟通转到文字留痕：不争吵，不承诺，不写个人原因。");
  return actions.slice(0, 5);
}

function buildSwitchRules({ route, fastMode, hasAgreementRisk, signed, strongReasons, market }) {
  if (signed) {
    return [
      "如果公司未按协议付款、未完成社保公积金或未提供离职证明，保存协议、银行流水和催办记录，按履约争议处理。",
    ];
  }
  if (hasAgreementRisk) {
    return [
      "如果公司愿意补充解释个人原因、再无争议、全部结清等待确认条款，再回到金额谈判。",
      "如果公司说模板不能改，就争取补偿明细附件、邮件确认、离职证明措辞、付款时间和社保截止月，不要只纠缠整份协议重写。",
      "如果公司坚持相关限制条款且不给任何补充确认，即使金额高，也先咨询律师或 12333/12348 后再签。",
      "如果已经签了，优先看协议是否存在欺诈、胁迫或未覆盖权益，不要默认还能直接追 2N。",
    ];
  }
  if (route === "未签：单方解除风险评估") {
    return [
      "如果证据不足或情绪/时间成本过高，回到协议核查与协商，优先换取确定性。",
      "如果公司给到你可接受、条款干净的方案，可以优先考虑落袋。",
      "如果短期找工作压力继续加大，社保延缴和离职日期后移要进入谈判包。",
    ];
  }
  return [
    fastMode ? "如果下家确定且协议干净，优先锁定付款时间、社保截止月和离职证明。" : "如果公司给到你可接受的确定性方案且协议干净，可以结束协商。",
    "如果公司拒绝书面说明理由，或程序瑕疵越来越明显，先咨询专业人士，再评估是否转入单方解除风险评估。",
    strongReasons || market === "hard" ? "如果证据链变强，协商条件可以重新评估。" : "如果很快拿到下家 offer，可以用确定性和速度换取不继续拉长战线。",
  ];
}

function buildPriorityFocus({ priority, route, signed, protection, agreementRisks, hasNoticeIssue, reason, offerGap, market, city, notes }) {
  const items = [];

  if (signed) {
    items.push(["核对履约", "你已签字或离职，重点不是按未签状态重新谈价，而是确认补偿到账、社保公积金、离职证明和未覆盖权益是否兑现。", "urgent"]);
  } else if (priority === "speed") {
    items.push(["签前快速核对", "可以尽快签，但先确认补偿明细、付款日期、离职原因、社保截止月和离职证明是否写清。", "urgent"]);
  } else if (priority === "max") {
    items.push(["上限准备：先核解除依据", "先要求公司书面说明解除类型和依据，再评估证据、时间、现金流和是否值得进一步行动；不直接预设 2N。", "urgent"]);
  } else {
    items.push(["稳妥多争：先拿书面明细", "先把补偿、工资奖金、年假、社保和付款日期逐项列清，再判断哪些项目值得继续争取。", "urgent"]);
  }

  if (reason === "restructure") items.push(["业务调整核查", "核对岗位是否真实取消、团队是否实际裁撤；不要只接受“组织调整”四个字。", "important"]);
  if (reason === "no_reason") items.push(["理由不明先书面化", "先要求公司书面说明解除依据，不替公司补理由，也不要先写个人原因离职。", "important"]);
  if (reason === "performance") items.push(["PIP 证据链", "重点看岗位标准、培训或调岗、再次考核是否完整；不要只争辩“我绩效不差”。", "important"]);
  if (reason === "discipline") items.push(["违纪场景别踩雷", "让公司拿制度、公示、事实证据和流程；同时不要越权下载资料，避免新增处分理由。", "important"]);

  if (city.includes("北京")) items.push(["北京工作居住证", "把社保不断缴、离职日期和证件续期节点一起核对，必要时将衔接安排写入书面确认。", "urgent"]);
  if (priority === "max" || route === "未签：单方解除风险评估") items.push(["确认对抗成本", "评估时间、现金流和情绪成本；不是直接预设仲裁或 2N。", "important"]);

  if (market === "hard") {
    items.push(["现金流压力", "短期难找下家时，补偿、社保延缴、离职日期后移和付款时间都要一起看。", "important"]);
  }

  return items.slice(0, city.includes("北京") ? 4 : 3);
}

function buildCriticalAlerts({ protection, hasNoticeIssue, offerGap, notes }) {
  const alerts = [];
  if (protection.length) alerts.push(["red", "法定特别保护", "先保留对应证明材料，并在签字或接受单方解除前咨询专业人士；不要只按普通 N+1 处理。"]);
  if (hasNoticeIssue) alerts.push(["yellow", "通知到离职不足 30 天", "单独核查本次解除类型是否涉及代通知金，不要让时间安排被补偿总额打包吞掉。"]);
  if (offerGap > 0) alerts.push(["yellow", "公司方案低于 N+1 参考", "先要求公司拆分补偿构成、工资奖金、年假和付款日期，不要只按一个总额判断。"]);
  if (notes) alerts.push(["yellow", "特殊情况待核对", "你填写了额外情况；它可能影响竞业、股权、证件衔接或公司施压，应单独留存相关材料。"]);
  return alerts;
}

function buildCommonQa() {
  return [
    ["金额是税前还是税后？", "本工具的 N、N+1、2N 和公司方案均按税前金额展示，不直接估算到账。解除补偿、工资、奖金、未休年假等可能有不同的个税和代扣处理；要求公司逐项列明税前金额、个税代扣方式、付款日和预计到账金额。"],
    ["2N 是不是无固定期限合同才有？", "不是。关键不是合同类型，而是公司是否违法解除或违法终止。司龄只决定金额基数，不决定 2N 资格。"],
    ["协议是制式模板，改不了怎么办？", "目标不一定是大改模板，而是争取补偿明细、邮件确认、附件说明、离职证明措辞、付款时间和社保截止月这些可执行确认。"],
    ["地区和时效怎么办？", "不同城市和仲裁/法院口径会不同，劳动争议通常还要注意一年时效。正式行动前可咨询当地劳动律师、人社部门或热线：12333 是人社公共服务咨询热线；12348 是公共法律服务热线。"],
  ];
}

function buildHrScript({ priority, route, fastMode, reason, signed, hasAgreementRisk, hasNoticeIssue, protection, negotiationReference, city }) {
  if (signed) {
    return "我想复核一下已签协议的履行和未覆盖事项。请帮我书面确认补偿付款时间、工资奖金结算、未休年假折算、社保公积金缴纳截止月、离职证明表述，以及协议是否覆盖上述全部项目。如有未覆盖部分，我希望单独列明并继续处理。";
  }

  if (priority === "max") {
    const clauseRequest = hasAgreementRisk
      ? "协议中涉及个人原因、双方再无争议、全部结清等表述，也请说明具体覆盖范围。"
      : "如提供协商协议，请同时列明补偿构成、付款日期和条款覆盖范围。";
    return `我目前不确认签署协商解除。请公司书面明确本次解除类型、解除理由、通知日期、离职日期，以及对应的事实和制度依据。${clauseRequest}我会在核对材料后，结合补偿、工资奖金、未休年假、社保公积金和离职证明统一评估并回复。`;
  }

  if (hasAgreementRisk && route === "未签：单方解除风险评估") {
    return "我需要先核对协议条款，但目前不确认签署协商解除。请公司书面明确本次解除依据、解除类型、通知日期和离职日期；如果公司坚持单方解除，请提供对应事实、制度依据和处理流程。协议中涉及个人原因、双方再无争议、全部结清或保密违约责任的部分，请同步说明是否可以删除或补充解释。";
  }

  if (hasAgreementRisk && fastMode) {
    return "我可以优先考虑协商解决，但需要先核对协议条款。请书面确认补偿总额、付款日期、工资奖金结算、未休年假、社保公积金缴纳截止月和离职证明表述；协议中涉及个人原因、双方再无争议、全部结清或保密违约责任的部分，请说明是否可以删除、补充解释，或通过邮件/附件确认本次是公司提出协商解除。";
  }

  if (hasAgreementRisk) {
    return "我需要先核对协议条款后再决定是否签署。请把补偿明细、离职原因表述、付款时间、社保缴纳截止月、离职证明措辞发我书面版。协议里涉及个人原因、双方再无争议、全部结清或保密违约责任的部分，也请说明是否可以删除、补充解释，或通过邮件/附件确认本次是公司提出协商解除。";
  }

  if (protection.length) {
    return "我目前存在法定保护情形，本次解除/协商解除需要更谨慎处理。请先以书面形式说明公司提出解除的依据、补偿计算方式、离职日期、社保缴纳截止月和离职证明表述。在相关事实和材料核对完成前，我不能签署会改变离职性质或放弃权利的文件。";
  }

  if (reason === "performance") {
    return "关于绩效/PIP 解除，我需要先核对岗位要求、绩效标准、PIP 目标、培训或调岗安排、再次考核记录，以及本次解除的具体依据。请把上述材料和补偿方案发我书面版。材料核对前，我不能签署个人原因离职或双方再无争议的文件。";
  }

  if (reason === "discipline") {
    return "公司如以违纪或制度问题作为解除依据，请书面说明具体违反哪条制度，并提供制度文本、公示/告知记录、事实证据和处理流程。我会在核对后回复。在此之前，我不能签署个人原因离职、全部结清或放弃争议的文件。";
  }

  if (route === "未签：单方解除风险评估") {
    return `我需要先按解除依据和证据来评估，而不是直接确认协商解除。请公司书面明确解除依据、解除类型、通知日期和离职日期。如果公司坚持单方解除，请提供相应事实和制度依据。我会结合证据、工资奖金、未休年假、社保公积金和离职证明统一评估。`;
  }

  if (fastMode) {
    return `我可以优先考虑协商解决。请按项目书面确认补偿、工资奖金、未休年假的税前金额、个税代扣方式和付款日期，以及社保公积金缴纳截止月${city.includes("北京") ? "、北京工作居住证衔接" : ""}和离职证明表述；并说明个人原因、双方再无争议、全部结清等条款具体覆盖哪些项目。`;
  }

  return "我倾向协商解决，但需要先把补偿构成和协议覆盖范围谈清楚。请公司书面列明补偿、工资奖金、未休年假的税前明细、个税代扣方式、付款时间、社保缴纳截止月和离职证明表述，并说明个人原因、双方再无争议、全部结清等条款具体覆盖哪些项目。我会在核对后回复。";
}

function renderList(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderFocus(items) {
  return items
    .map(([title, body, level]) => `
      <div class="focus-item ${level === "urgent" ? "urgent" : ""}">
        <span>${level === "urgent" ? "重点" : "注意"}</span>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(body)}</p>
      </div>`)
    .join("");
}

function renderCriticalAlerts(items) {
  if (!items.length) return "";
  return `<section class="critical-alerts" aria-label="需要立即关注的事项">
    <p class="kicker">需要立即关注</p>
    ${items.map(([level, title, body]) => `
      <div class="critical-alert ${level}">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(body)}</p>
      </div>`).join("")}
  </section>`;
}

function renderQa(items) {
  return items
    .map(([question, answer]) => `
      <details class="qa-item">
        <summary>${escapeHtml(question)}</summary>
        <p>${escapeHtml(answer)}</p>
      </details>`)
    .join("");
}

function renderDetails(title, body, open = false) {
  return `
    <details class="result-detail" ${open ? "open" : ""}>
      <summary>${escapeHtml(title)}</summary>
      <div class="detail-body">${body}</div>
    </details>`;
}

function renderUnsignedDetails(r) {
  const agreement = `<h3>签字前需确认的条款</h3><ul class="list">${renderList(r.agreementWarnings.slice(0, 4))}</ul>`;
  const evidence = `<h3>建议保留的证据</h3><ul class="list">${renderList(r.evidence.slice(0, 6))}</ul>`;
  const twoN = `<h3>2N 判断</h3><ul class="list">${renderList(r.twoNReadiness.slice(0, 3))}</ul>`;
  const support = `<h3>留痕与合规</h3><ul class="list">${renderList(r.complianceWarnings.slice(0, 2))}</ul><h3>何时调整策略</h3><ul class="list">${renderList(r.switchRules.slice(0, 2))}</ul>`;

  if (r.strategy.label.includes("快速落袋")) {
    return renderDetails("签前核对清单", agreement, true)
      + renderDetails("展开看：协议之外还要确认什么", `<h3>金额卡住时，可以交换什么</h3><ul class="list">${renderList(r.negotiationPackage.slice(0, 4))}</ul>${support}`);
  }
  if (r.strategy.label.includes("争取上限")) {
    return renderDetails("解除依据、2N 与证据", `<h3>公司理由的核查方向</h3><p>${escapeHtml(reasonText(r.reason))}</p>${twoN}${evidence}`, true)
      + renderDetails("展开看：协议、施压与求助", `${agreement}<h3>公司施压应对</h3><ul class="list">${renderList(r.pressurePlan.slice(0, 3))}</ul>${support}`);
  }
  return renderDetails("协议、金额与证据", `${agreement}<h3>金额卡住时，可以交换什么</h3><ul class="list">${renderList(r.negotiationPackage.slice(0, 4))}</ul>${evidence}`, true)
    + renderDetails("展开看：2N、施压与求助", `${twoN}<h3>公司施压应对</h3><ul class="list">${renderList(r.pressurePlan.slice(0, 3))}</ul>${support}`);
}

function bindResultActions(r) {
  document.querySelector("#editBtn").addEventListener("click", () => {
    state.current = state.answers.status === "signed" ? 0 : questionSequence.length - 1;
    renderQuestion();
  });
  const copyButton = document.querySelector("#copyScriptBtn");
  if (copyButton) copyButton.addEventListener("click", async () => {
    const button = copyButton;
    try {
      await navigator.clipboard.writeText(r.hrScript);
      button.textContent = "已复制";
      setTimeout(() => { button.textContent = "复制话术"; }, 1800);
    } catch {
      button.textContent = "请手动复制";
    }
  });
  document.querySelector("#resetBtn").addEventListener("click", () => {
    state.answers = {};
    state.current = 0;
    renderQuestion();
  });
}

function renderSignedResult(r) {
  result.innerHTML = `
    <section class="output-section signed-result">
      <div class="result-hero">
        <p class="kicker">已签后的履约清单</p>
        <h2>已签字：履约复核</h2>
        <p>以已签协议为准，不再重新谈条件。只核对公司是否按协议约定履行。</p>
      </div>

      <div class="signed-checklist">
        <div class="checklist-item"><span>1</span><div><h3>留存已签协议</h3><p>保存完整协议、签署页和公司方案原件；以其中的金额、付款日和履行条件为准。</p></div></div>
        <div class="checklist-item"><span>2</span><div><h3>补偿是否到账</h3><p>到约定日期后核对银行流水；金额、代扣税和到账时间是否与协议一致。</p></div></div>
        <div class="checklist-item"><span>3</span><div><h3>社保、公积金与交接</h3><p>按协议或法定流程核对缴纳截止月、转移办理和工作交接是否完成。</p></div></div>
        <div class="checklist-item"><span>4</span><div><h3>离职证明是否拿到</h3><p>离职时确认公司已出具证明；若协议已约定表述，核对是否一致。</p></div></div>
      </div>

      <p class="signed-note">没有到约定付款日或履行节点前，不需要再发起谈判；先保留协议和实际履行记录。</p>
    </section>

    ${renderDetails("到期未付或未履行时怎么办", `<ul class="list">${renderList(r.pressurePlan)}</ul><ul class="list">${renderList(r.switchRules)}</ul>`)}

    <div class="actions">
      <button type="button" class="ghost" id="editBtn">返回修改</button>
      <button type="button" class="primary" id="resetBtn">重新开始</button>
    </div>
  `;
  bindResultActions(r);
}

function renderResult() {
  const r = assess();
  form.classList.add("hidden");
  result.classList.remove("hidden");
  const signedShortcut = state.answers.status === "signed";
  progressLabel.textContent = signedShortcut ? "1 / 1" : `${questionSequence.length} / ${questionSequence.length}`;
  progressBar.style.width = "100%";
  stageHint.textContent = "已生成你的第一版裁员应对卡。";
  renderSteps();

  if (r.signed) {
    renderSignedResult(r);
    return;
  }

  result.innerHTML = `
    <section class="output-section situation-section">
      <div class="result-hero">
        <p class="kicker">${escapeHtml(r.strategy.label)}</p>
        <h2>${escapeHtml(r.strategy.title)}</h2>
        <p>${r.recommendation}</p>
      </div>

      <div class="cards situation-cards">
        <div class="card"><small>当前判断</small><strong class="${r.posture.className}">${r.route.replace("未签：", "")}</strong></div>
        <div class="card"><small>公司当前方案</small><strong>${r.currentOffer ? `${money(r.currentOffer)} 元` : "尚未填写"}</strong></div>
        <div class="card"><small>${escapeHtml(r.negotiationReference.title)}</small><strong>${escapeHtml(r.negotiationReference.value)}</strong></div>
      </div>

      <p class="tax-note">金额均按税前参考或公司书面税前方案展示，不等于实际到账。请要求 HR 单列补偿、工资、奖金、年假等项目的税前金额、个税代扣方式和付款日。</p>
      ${renderCriticalAlerts(r.criticalAlerts)}
      <div class="focus-section">
        <div class="section-title">
          <p class="kicker">优先处理</p>
          <h3>你现在要盯住的事</h3>
        </div>
        <div class="focus-grid">${renderFocus(r.priorityFocus)}</div>
      </div>

      <div class="action-grid">
        <div class="action-card do-card">
          <p class="kicker">今天做</p>
          <h3>${r.nextActions.length >= 3 ? "先做这三件事" : "现在先做这些"}</h3>
          <ul class="list">${renderList(r.nextActions.slice(0, 3))}</ul>
        </div>
        <div class="action-card dont-card">
          <p class="kicker">先别做</p>
          <h3>两条底线</h3>
          <ul class="list">${renderList(r.dontActions)}</ul>
        </div>
      </div>

      <div class="details-stack">
        ${renderUnsignedDetails(r)}
      </div>
    </section>

    <section class="output-section script-section">
      <div class="section-title">
        <p class="kicker">直接沟通</p>
        <h3>复制给 HR 的话术</h3>
      </div>
      <div class="script-box">${escapeHtml(r.hrScript)}</div>
      <button type="button" class="primary copy-button" id="copyScriptBtn">复制话术</button>
    </section>

    <section class="output-section qa-card">
      <div class="section-title">
        <p class="kicker">通用说明</p>
        <h3>常见问题</h3>
      </div>
      ${renderQa(r.commonQa)}
    </section>

    <div class="actions">
      <button type="button" class="ghost" id="editBtn">返回修改</button>
      <button type="button" class="primary" id="resetBtn">重新开始</button>
    </div>
  `;

  bindResultActions(r);
}

prevBtn.addEventListener("click", () => {
  saveCurrentAnswer();
  state.current = Math.max(0, state.current - 1);
  renderQuestion();
});

nextBtn.addEventListener("click", () => {
  if (!validateCurrentQuestion()) return;
  saveCurrentAnswer();
  if (state.current === 0 && state.answers.status === "signed") {
    renderResult();
    return;
  }
  if (state.current === questionSequence.length - 1) {
    renderResult();
    return;
  }
  state.current += 1;
  renderQuestion();
});

renderQuestion();
