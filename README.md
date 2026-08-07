<p align="center">
  <img src="hero.svg" alt="Get My Fucking Money — 裁员应对卡" width="100%" />
</p>

<p align="center">
  <a href="#"><img alt="类型" src="https://img.shields.io/badge/类型-裁员应对卡-1f7a65?style=flat-square" /></a>
  <a href="#"><img alt="形态" src="https://img.shields.io/badge/形态-纯静态_Web-1f7a65?style=flat-square" /></a>
  <a href="#"><img alt="后端" src="https://img.shields.io/badge/后端-无-eef7f4?style=flat-square" /></a>
  <a href="#"><img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white" /></a>
  <a href="#"><img alt="Skill" src="https://img.shields.io/badge/Codex-Skill-145c4b?style=flat-square" /></a>
  <a href="#"><img alt="语言" src="https://img.shields.io/badge/语言-简体中文-687385?style=flat-square" /></a>
</p>

<h1 align="center">Get My Fucking Money · 裁员应对卡</h1>

<p align="center"><strong>被裁员不等于你的能力或价值有问题。先把协议、金额和事实核对清楚，再决定下一步。</strong></p>

---

## 目录

- [为什么需要它](#为什么需要它)
- [你会拿到什么](#你会拿到什么)
- [两条路线，同一套决策逻辑](#两条路线同一套决策逻辑)
- [Web：7 个问题，先决定今天做什么](#web7-个问题先决定今天做什么)
- [用 Codex skill 对话](#用-codex-skill-对话)
- [本地体验 Web](#本地体验-web)
- [部署到 Vercel 和 Cloudflare Pages](#部署到-vercel-和-cloudflare-pages)
- [自动部署到 Cloudflare](#自动部署到-cloudflare)
- [边界很重要](#边界很重要)
- [开发与验证](#开发与验证)
- [维护契约](#维护契约)
- [项目结构](#项目结构)

---

## 为什么需要它

当 HR 告诉你「组织调整」「绩效不达标」或「协商解除」时，最难的通常不是计算一个数字，而是在压力下**不签错、不漏钱、不被节奏带走**。

> [!NOTE]
> **裁员应对卡**把这些零散的问题收敛为一条清晰路径：
>
> ```text
> 当前状态 → 关键事实 → 你的目标 → 一张今天能用的应对卡
> ```
>
> 它不会替你作法律结论，也不会把 N+1 或 2N 当作默认报价。它做的是帮你整理信息、准备沟通，并在合规边界内保留与本人权益相关的材料。

---

## 你会拿到什么

一张应对卡只保留此刻真正影响你行动的信息：

| 部分 | 回答的问题 |
| --- | --- |
| **现状与行动** | 我处于什么路径？最需要注意什么？今天做什么、先别做什么？ |
| **复制给 HR 的话术** | 如何索要书面依据、协议说明与补偿明细，又不仓促承诺？ |
| **常见问题** | 税前税后、制式协议、2N、地区口径和时效等通用问题怎么理解？ |

> [!IMPORTANT]
> **特别保护、通知到离职不足 30 天、公司方案低于 N+1 税前参考，以及你填写的特殊情况**，都会以**不能被折叠截断的红黄提示**出现在结果中——这些信息关系到你的核心权益，不会被淹没。

---

## 两条路线，同一套决策逻辑

| 入口 | 适合什么时候用 | 交付方式 |
| --- | --- | --- |
| **Web 裁员应对卡** | 想独立、快速地梳理一次情况 | 固定七步问答，生成可阅读的结果卡 |
| **Codex skill** | 已有部分情况，希望边聊边补齐事实 | 对话补问后生成同结构的文字应对卡 |

两者共同使用**状态、特别保护、公司理由、用户目标、日期、金额和特殊情况**这七类输入；不同入口不应得出相互矛盾的路线或行动建议。

```mermaid
flowchart LR
    A[当前状态] --> B[关键事实\n特别保护 / 公司理由]
    B --> C[你的目标\n落袋 / 多争 / 上限]
    C --> D[一张今天能用的应对卡]
    D --> E[现状与行动]
    D --> F[复制给 HR 的话术]
    D --> G[常见问题]
```

---

## Web：7 个问题，先决定今天做什么

1. **当前状态**：未签字；已签字或已离职。
2. **法定特别保护**：孕产哺乳、法定医疗期、已认定工伤或职业病、临近退休等。
3. **公司给出的理由**：业务调整、绩效/PIP、违纪，或理由不明。
4. **你的目标**：快速落袋、稳妥多争，还是争取上限。
5. **日期信息**：通知日期与离职日期。
6. **金额信息**：司龄、月均税前工资、公司书面方案与城市。
7. **特殊情况**：竞业、RSU/期权、北京工作居住证、HR 施压、协议表述等。

已签字或已离职时，页面会直接进入**履约复核**：核对协议、付款、社保公积金、离职证明和已经承诺的事项，不再把你带回未签状态重新谈价。

未签字时，用户目标会**实际改变结果卡**，而不是只换一个标题：

| 你的目标 | 首要任务 | 默认展开 |
| --- | --- | --- |
| **快速落袋** | 签前快速核对金额、付款日、离职原因、社保与离职证明 | 协议与签前确认 |
| **稳妥多争** | 先拿到补偿、工资奖金、年假、社保与协议范围的书面明细 | 协议、金额与必要材料 |
| **争取上限** | 先验证公司解除依据、事实与程序 | 解除依据、2N 理论参考与证据 |

---

## 用 Codex skill 对话

在 Codex 中直接输入：

```text
使用 $get-my-fucking-money 帮我分析：

我未签字，HR 说业务调整，司龄 8 年，月均税前 1 万，
公司方案 9 万，15 天后离职。我想多争一点。
```

提到「被裁员」「裁员赔偿」「N+1」「2N」「公司让我走」「HR 让我签离职协议」「协商解除」「PIP 被裁」「绩效不达标让我走」或「离职补偿」时，skill 也会自动匹配。

> [!WARNING]
> 它不生成仲裁申请书，不替用户选择仲裁策略。涉及签字、单方解除、特别保护、绩效或违纪争议、时效或金额较大时，**应咨询当地专业人士**。

---

## 本地体验 Web

项目没有后端、数据库或第三方依赖。直接打开 [index.html](index.html)，或在项目根目录运行：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

---

## 部署到 Vercel 和 Cloudflare Pages

这个项目是纯静态 Web，没有后端、数据库或第三方运行时依赖。部署时先构建出 `dist/`，其中只包含网页必需的 `index.html`、`app.js`、`styles.css` 和 `hero.svg`。

这样 `README.md`、`SKILL.md`、测试和设计文档不会随着静态站点对外发布。

### Vercel

从 GitHub 导入项目时使用：

| 设置项 | 值 |
| --- | --- |
| Framework Preset | `Other` |
| Root Directory | 项目根目录 |
| Build Command | 使用仓库内的 `vercel.json` |
| Output Directory | 使用仓库内的 `vercel.json` |

生产构建会自动运行：

```bash
npm run build:vercel
```

它会注入 Vercel Analytics。手动发布：

```bash
npx vercel --prod
```

### Cloudflare Pages

从 GitHub 导入项目时使用：

| 设置项 | 值 |
| --- | --- |
| Framework Preset | `None` |
| Root Directory | 项目根目录 |
| Build Command | `npm run build:cloudflare` |
| Build output directory | `dist` |

也可以用 Wrangler 手动发布：

```bash
npm run build:cloudflare
npx wrangler pages deploy dist --project-name get-my-fucking-money
```

Cloudflare 构建会生成 `_headers`，保留基础安全响应头。Cloudflare Web Analytics 不写入项目源码：将自定义域名接入 Cloudflare 并在 Dashboard 开启自动注入即可。

> [!NOTE]
> `vercel.json` 只由 Vercel 使用；Cloudflare Pages 使用 `dist/_headers`。两个平台共享同一套网站代码，但各自生成适配的部署产物。

---

## 自动部署到 Cloudflare

由于当前 Pages 项目是 Direct Upload，项目使用 GitHub Actions + Wrangler 自动发布。每次向 `main` push 后，Actions 会构建 `dist/` 并部署到 Cloudflare Pages。

在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中添加：

| Secret | 内容 |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token，仅需 `Account → Cloudflare Pages → Edit` |
| `CLOUDFLARE_ACCOUNT_ID` | `a0207e0488c32e6c9c04af966f68c5cc` |

工作流文件：[`.github/workflows/cloudflare-pages.yml`](.github/workflows/cloudflare-pages.yml)。

---

## 边界很重要

> [!CAUTION]
> - 这不是法律意见，不承诺补偿金额、胜诉或仲裁结果。
> - 2N 不是无固定期限合同专属，也不会因为司龄或公司理由自动成立。
> - 协商协议中的「双方再无争议」「全部结清」「个人原因」等表述可能常见，但签字前仍应核对事实、结算范围与限制后果。
> - 处理材料时遵守公司制度、保密、数据安全、个人隐私和与本人事项的关联性。项目不建议任何特定的材料保存方式。
> - 需要外部咨询时：`12333` 是人社公共服务咨询热线，`12348` 是公共法律服务热线。

---

## 开发与验证

需要 Node.js 20 或更高版本。

```bash
npm test
```

没有 npm 时：

```bash
node test.mjs
node tests/v2-regression.mjs
```

测试覆盖 Web 冒烟场景、61 种有效结果卡组合、2,160 条可达路径，以及 skill 的 9 个映射用例与安全边界。

---

## 维护契约

[docs/decision-contract.md](docs/decision-contract.md) 是 Web 与 skill 的唯一产品契约。修改问题顺序、路线、信号或输出结构时，先更新这份契约，再同步 Web、[SKILL.md](SKILL.md) 与测试。

---

## 项目结构

```text
.
├── index.html / app.js / styles.css    # 静态 Web 应用
├── scripts/build-static.mjs             # 生成 Vercel / Cloudflare 共享产物
├── SKILL.md                            # Codex 对话入口
├── docs/decision-contract.md           # 共享产品契约
├── tests/                              # skill 回归用例
├── smoke-test.mjs                      # Web 场景测试
├── combination-audit.mjs               # Web 组合审计
└── reachable-path-audit.mjs            # Web 路径审计
```

---

<p align="center">
  <strong>先把协议、金额和事实摆到台面上。再决定，要不要签。</strong>
</p>
