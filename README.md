# 数字人智能体开发工具包

## 这是什么？

一个 Claude Code 技能包。把它放进项目目录，用自然语言描述需求，AI 从内置模板帮你搭出一个可运行的数字人 Demo。

## 怎么安装？

**方式一：npx 一键安装（推荐）**

```bash
# 国内走 gitee（注意：.git 后缀必须带上）
npx skills add https://gitee.com/xmovmaster/avatar-agent-builder.git

# 能访问 GitHub 的话
npx skills add publicize0828/avatar-agent-builder
```

支持 Claude Code、Cursor、Kimi Code 等 70+ 种 AI 编程工具，安装时按提示选择你的工具即可。

**方式二：手动安装**

```bash
# 1. 把仓库克隆到任意位置（仓库根目录就是 skill 本体）
git clone https://gitee.com/xmovmaster/avatar-agent-builder.git

# 2. 复制到你项目的 .claude/skills/ 下
mkdir -p 你的项目根目录/.claude/skills
cp -r avatar-agent-builder 你的项目根目录/.claude/skills/
```

装好后重启你的 AI 工具，然后在对话里说：**"帮我做一个挂号导办"**

## 怎么使用？

| 你说 | AI 做 |
|------|------|
| "帮我做一个医院挂号 Demo" | 复制业务流模板 → 引导改状态机 → 写 System Prompt |
| "做一个客服聊天" | 复制纯对话模板 → 教你改人设 |
| "展示 SDK 有哪些能力" | 复制能力展示模板 → 直接可用 |

## 内置模板

```
templates/
├── flow/    # 业务流（挂号/办证/理赔/开户）— 状态机 + Widget + LLM 意图
├── chat/    # 纯对话（客服/助手/陪聊）— ASR + LLM + System Prompt
└── sdk/     # 能力展示 — SDK 全部配置项可视面板
```

每个模板都是完整的可运行项目：`pnpm install && pnpm dev` 即可。

## 需要什么？

- Node.js 18+ / pnpm
- [魔珐星云](https://xingyun3d.com/)账号（获取 APP ID / SECRET）
- Claude Code
