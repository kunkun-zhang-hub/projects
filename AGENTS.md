# 项目上下文

## 项目概述

**哄哄模拟器** - AI 扮演生气的对象，用户通过选择题的方式在 10 轮内把对方哄好的情侣互动游戏。

### 核心特性

- **动态对话生成**: 每轮对话和选项都由 LLM 实时生成，无预设题库
- **情绪化语音**: 使用 TTS 自动生成语音，体现情绪变化
- **趣味减分选项**: 包含搞笑、离谱的选项，增强分享欲
- **好感度系统**: 隐藏数值，通过进度条展示

### 游戏流程

```
开始界面 → 选择性别/场景/语音 → 游戏主界面 → 10轮互动 → 结束界面
```

## 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **AI 集成**: coze-coding-dev-sdk (LLM + TTS)
- **状态管理**: React Context API

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   │   └── route.ts       # 对话生成 API
│   │   │   └── tts/
│   │   │       └── route.ts       # 语音合成 API
│   │   ├── layout.tsx             # 全局布局
│   │   └── page.tsx               # 主页面
│   ├── components/
│   │   ├── ui/                    # shadcn/ui 组件（预置）
│   │   ├── StartScreen.tsx        # 开始界面
│   │   ├── GameScreen.tsx         # 游戏主界面
│   │   ├── GameOverScreen.tsx     # 结束界面
│   │   ├── AffectionBar.tsx       # 好感度进度条
│   │   └── LoadingAnimation.tsx   # 加载动画
│   ├── context/
│   │   └── GameContext.tsx        # 游戏状态管理
│   ├── types/
│   │   └── game.ts                # 类型定义
│   ├── hooks/                     # 自定义 Hooks
│   └── lib/                       # 工具库
├── next.config.ts                 # Next.js 配置
├── package.json                   # 项目依赖管理
└── tsconfig.json                  # TypeScript 配置
```

## 核心功能模块

### 1. 开始界面 (StartScreen)

- 选择对方性别（女/男）
- 选择预设场景（5个）
- 选择语音类型（根据性别动态显示）
- 开始游戏按钮

### 2. 游戏主界面 (GameScreen)

- 对话气泡显示（对方左侧，用户右侧）
- 好感度进度条（顶部）
- 当前轮次显示（第 X 轮 / 共 10 轮）
- 6个选项按钮（支持换行）
- 语音播放按钮（仅对方消息）
- 加载动画（生成时显示）

### 3. 结束界面 (GameOverScreen)

- 成功：撒花动画、甜蜜的结束对话
- 失败：心碎动画、绝情的结束对话
- 重玩按钮

### 4. API 接口

- `/api/chat`: 对话生成接口
- `/api/tts`: 语音合成接口

## 关键实现逻辑

### 好感度规则

- **初始值**: 20
- **范围**: -50 ~ 100
- **胜利条件**: 10轮内好感度 >= 80
- **失败条件**: 好感度 < -50 或 10轮用完好感度 < 80

### 防重复生成

使用 `useRef` 跟踪生成状态，防止用户快速点击触发多次 API 请求。

### 语音更新机制

跟踪消息 ID，每轮生成新语音，避免语音缓存问题。

### 文本清理

在调用 TTS 前，清理文本中的动作描述（括号内容），避免语音念出括号内容。

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。

**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

### 项目运行

- 开发环境：`coze dev`（端口 5000，支持 HMR）
- 生产环境：`coze build && coze start`

### 代码规范

- 组件：PascalCase (`GameScreen.tsx`)
- 函数：camelCase (`handleSelectOption`)
- 常量：UPPER_SNAKE_CASE (`MAX_ROUNDS`)
- 类型：PascalCase (`GameState`, `Message`)

### Hydration 错误预防

严禁在 JSX 渲染逻辑中直接使用 `typeof window`、`Date.now()`、`Math.random()` 等动态数据。必须使用 `'use client'` 并配合 `useEffect` + `useState` 确保动态内容仅在客户端挂载后渲染。

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**


