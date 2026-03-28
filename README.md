# 薪资谈判模拟器

基于 AI 的薪资谈判练习平台，帮助求职者在真实谈判前提升信心和技巧。

## 功能

- **三种 HR 人设**：沈傲霜（强势难搞）、黄豆豆（公正中立）、苏念卿（温暖支持）
- **真实市场行情**：AI 实时检索岗位所在城市的市场薪资洞察
- **教练实时点评**：每轮对话后给出针对性反馈
- **语音交互**：HR 语音播报，支持语音输入
- **谈判复盘**：对话结束后生成完整分析，包含优劣势、每轮点评、改进话术

## 快速开始

### 依赖

- Node.js 18+

### 安装

```bash
npm run install:all
```

### 启动

```bash
npm run dev
```

- 前端：http://localhost:3002
- 后端：http://localhost:5174

项目启动后默认进入**演示模式**，无需配置任何密钥即可体验完整流程。

## 启用 AI 功能（完整模式）

在 `Q-folder/backend/` 下创建 `.env` 文件：

```env
PORT=5174
NODE_ENV=development
LLM_BASE_URL=https://aiping.cn/api/v1
LLM_API_KEY=你的密钥
LLM_MODEL=kimi-k2.5
```

完整功能文件已在 `Q-folder/` 目录下，`.env` 创建后重启即自动切换到完整模式。

## 技术栈

- **前端**：Next.js 14、TypeScript、Tailwind CSS
- **后端**：Express.js、Node.js
- **AI**：兼容 OpenAI 格式的 LLM API
- **语音**：MiniMax Speech API

## 项目结构

```
├── backend/          # Express 后端
│   ├── data/         # 演示数据、薪资基础数据
│   ├── routes/       # API 路由
│   └── services/     # HR Agent、教练 Agent、语音服务
├── frontend/         # Next.js 前端
│   ├── app/          # 页面（首页、谈判、复盘）
│   ├── components/   # 组件
│   └── lib/          # API 封装、类型定义
└── Q-folder/         # 完整功能文件（含密钥，不提交）
```

## 注意

`Q-folder/` 含 API 密钥等敏感信息，已加入 `.gitignore`，请勿提交到公开仓库。

---

## 📄 License

MIT — feel free to fork and adapt for your own interview practice tools.
