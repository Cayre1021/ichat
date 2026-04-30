# Ichat — 对话式 AI 聊天应用 · 设计文档

> 日期：2026-04-30
> 状态：设计定稿
> 技术栈：React 18 + Vite + PWA + GitHub Pages

---

## 1. 概述

Ichat 是一个 Telegram 风格的对话式 AI 聊天 PWA（Progressive Web App），用户可以在手机浏览器中获得近似原生应用的体验。核心功能是创建多个 AI 角色，每个角色绑定不同的 AI 模型/API，在统一的聊天界面中与不同角色对话。

**核心价值主张：**
- 多模型统一入口（Deepseek / OpenAI / Anthropic / 自定义 API）
- 角色扮演式 AI 对话（自定义角色设定、头像、风格）
- Telegram 级别的 UX 流畅度
- 纯前端，部署到 GitHub Pages 即可手机访问

---

## 2. 技术架构

### 2.1 技术选型

| 层 | 技术 | 理由 |
|---|---|---|
| 框架 | React 18 + Vite | 生态成熟，PWA 支持好 |
| 语言 | JavaScript (JSX) | 开发效率高 |
| 路由 | React Router v6 (HashRouter) | 兼容 GitHub Pages |
| 状态管理 | React Context + useReducer | 无复杂跨组件状态，够用 |
| 样式 | CSS Modules + CSS 变量 | 主题系统需要运行时变量切换 |
| 图标 | 内联 SVG 组件 | 不依赖外部 CDN，保证离线可用 |
| 存储 | localStorage | API 密钥 + 聊天记录 + 角色配置 |
| 部署 | GitHub Pages | 静态文件，零服务器成本 |
| PWA | vite-plugin-pwa | Service Worker + manifest.json |

### 2.2 架构图

```
┌─────────────────────────────────────────┐
│              PWA Shell                   │
│  ┌───────────────────────────────────┐  │
│  │        App  (主题 Context)         │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │       Bottom Nav            │  │  │
│  │  │  [聊天] [角色] [设置]       │  │  │
│  │  └─────────────────────────────┘  │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │     <Routes>                │  │  │
│  │  │  / → ChatListPage           │  │  │
│  │  │  /chat/:id → ChatPage       │  │  │
│  │  │  /characters → CharListPage │  │  │
│  │  │  /characters/new → CharEdit │  │  │
│  │  │  /characters/:id → CharEdit │  │  │
│  │  │  /settings → SettingsPage   │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │     Services Layer                │  │
│  │  API Service (fetch 调用各 AI)    │  │
│  │  Storage Service (localStorage)   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### 2.3 无后端设计

所有 API 请求直接从浏览器发出。支持的 API 协议：
- **OpenAI 兼容协议**：Deepseek、OpenAI、以及任何兼容 OpenAI API 格式的服务
- **Anthropic 协议**：Claude API (含 `anthropic-version` 请求头)

浏览器 CORS 支持情况：
- Deepseek ✅ 完全支持
- OpenAI ✅ 完全支持
- Anthropic ✅ 支持浏览器端调用

---

## 3. 数据模型

### 3.1 API 密钥

```javascript
{
  id: string,           // uuid
  provider: string,     // 'deepseek' | 'openai' | 'anthropic' | 'custom'
  apiKey: string,       // 加密存储 (简单 base64 编码)
  baseUrl: string,      // 自定义 API 地址
  model: string,        // 默认模型名
  label: string,        // 显示名称
  createdAt: number,
}
```

选择内置提供商时自动填入默认 model 和 baseUrl，用户可修改。选择"其他"时全为空，由用户完全自定义。

| 提供商 | 默认模型名 | 默认 API 地址 |
|---|---|---|
| Deepseek | deepseek-chat | https://api.deepseek.com |
| OpenAI | gpt-4o | https://api.openai.com/v1 |
| Anthropic | claude-sonnet-4-20250514 | https://api.anthropic.com/v1 |
| 其他 |（用户输入）|（用户输入）|

### 3.2 角色 (Character)

```javascript
{
  id: string,           // uuid
  name: string,         // 角色名称
  avatar: string,       // 头像 emoji/文字/颜色配置
  apiKeyId: string,     // 关联的 API 密钥 ID
  model: string,        // 模型名称 (如 'deepseek-chat')
  systemPrompt: string, // 角色设定
  style: string[],      // 对话风格标签 ['友好', '专业']
  temperature: number,  // 0-1 创造力
  multiModal: boolean,  // 是否开启多模态
  createdAt: number,
  updatedAt: number,
  pinned: boolean,      // 是否置顶
}
```

### 3.3 会话 / 聊天

```javascript
{
  id: string,           // uuid
  characterId: string,  // 关联的角色 ID
  createdAt: number,
  updatedAt: number,
  lastMessage: string,  // 最后一条消息预览
  unreadCount: number,  // 未读数
}
```

### 3.4 消息

```javascript
{
  id: string,
  sessionId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,         // Markdown 格式
  attachments: [{
    type: 'image' | 'file',
    name: string,
    data: string,          // base64 或 URL
    mimeType: string,
  }],
  status: 'sending' | 'sent' | 'read' | 'error',
  isEdited: boolean,       // 是否被编辑过
  replyTo: string | null,  // 引用的消息 ID
  replyingTo: {            // 引用快照（显示用）
    id: string,
    senderName: string,
    content: string,
  },
  timestamp: number,
}
```

### 3.5 主题

```javascript
{
  id: string,           // 'light-classic' | 'dark-classic' | 'night' | 'ocean-blue' | 'twilight-purple' | 'mint-green'
  name: string,
  colors: {
    headerBg: string,
    headerText: string,
    chatBg: string,
    messageBubbleAI: string,
    messageBubbleUser: string,
    messageTextAI: string,
    messageTextUser: string,
    inputBg: string,
    navBg: string,
    navBorder: string,
    tabActive: string,
    tabInactive: string,
    primaryText: string,
    secondaryText: string,
    // ... 完整色板
  }
}
```

---

## 4. 页面设计

### 4.1 路由结构

| 路径 | 页面 | 说明 |
|---|---|---|
| `/` | ChatListPage | 聊天列表首页，底部 Tab: 聊天 |
| `/chat/:sessionId` | ChatPage | 具体角色对话界面 |
| `/characters` | CharacterListPage | 角色管理，底部 Tab: 角色 |
| `/characters/new` | CharacterEditPage | 创建新角色 |
| `/characters/:id/edit` | CharacterEditPage | 编辑角色 |
| `/settings` | SettingsPage | 设置页，底部 Tab: 设置 |

### 4.2 底部导航 (BottomTabBar)

三个 Tab，始终固定在页面底部：

| Tab | 图标 | 路径 | 激活态颜色 |
|---|---|---|---|
| 聊天 | 聊天气泡 SVG | `/` | 主题主色 |
| 角色 | 用户头像 SVG | `/characters` | 主题主色 |
| 设置 | 齿轮 SVG | `/settings` | 主题主色 |

- 图标使用内联 SVG（无外部依赖）
- 激活态图标填充 + 文字加粗
- 非激活态灰色 (`#999` 浅色 / `#7a8085` 深色)
- 底部有安全区域适配（`env(safe-area-inset-bottom)`）

### 4.3 聊天首页 (ChatListPage)

**功能要素：**
- 顶部导航：Ichat 标题 + 搜索 icon + 添加 icon (➕)
- 搜索栏：本地模糊搜索聊天记录
- 聊天列表：按更新时间倒序
  - 左侧：角色圆形头像（48px）+ 在线绿点
  - 中间：角色名 + 最后消息预览 + 草稿标识
  - 右侧：时间 + 未读角标（绿色圆角矩形）
  - 置顶项：带图钉图标，排列在最前
- 底部 Tab 导航

**交互：**
- 点击角色 → 进入 `/chat/:sessionId`
- 长按 → 显示操作菜单（删除/置顶/标记已读）
- 左滑 → 显示红色删除按钮
- 删除动画：确认对话框 → 点击删除 → 粉碎动画
- ➕ 点击 → 弹出菜单（新建角色 / 新建群组）
- 搜索 icon → 展开搜索输入框

**空状态：**
- 未创建角色时显示引导插画：浮动画笔图标 + "还没有聊天记录" + "去创建角色" 按钮
- 无搜索结果时显示："未找到匹配的聊天"

### 4.4 聊天对话页 (ChatPage)

#### 4.4.1 基本结构

- 顶部导航：返回箭头 + 角色头像（36px）+ 角色名/在线状态 + 🔍搜索 icon + 菜单 icon
- 消息列表：从下到上排列，新消息在底部
- 输入工具栏：📎附件按钮 + 圆角输入框 + 😊表情按钮 + 🎤语音按钮 + 发送按钮

#### 4.4.2 消息气泡类型

| 类型 | 渲染方式 |
|---|---|
| 纯文本 | 圆角气泡，用户蓝色(#2f6ea5)右对齐，AI 白色左对齐+头像 |
| 代码块 | 深色背景(`#1a1b26` 浅色 / `#0d1117` 深色) + 语言标签 + 复制按钮 + 行号 |
| 图片 | 缩略图预览，点击放大 |
| 表格 | Markdown 转 HTML 表格，蓝色表头，交替行背景 |
| 文件 | 文件图标 + 名称 + 大小 |
| 混合 | 多种类型组合在同一消息中 |

#### 4.4.3 消息状态指示

- 单勾 ✓ — 已发送
- 双勾 ✓✓ — 已送达
- 双勾绿色 ✓✓ — 已读
- 红色 ⚠️ — 发送失败（可点击重试）
- 时间戳跟随每条消息

#### 4.4.4 交互细节

- 发送后乐观更新（立即显示在界面）
- SSE 流式输出（逐 token 渲染 AI 回复）
- 正在输入指示器（三点跳动动画 + AI 头像）
- 键盘弹出时输入框跟随上移
- 点击空白区域收起键盘
- 下拉加载历史消息

### 4.5 角色管理页 (CharacterListPage)

- 顶部导航：标题"角色管理" + ➕ 创建按钮
- 搜索栏
- 角色卡片网格（2 列）
  - 每张卡片：顶部渐变背景色块 + 圆形头像（居中）+ 角色名 + 模型标签
  - 最后一张：虚线框 + "+" 创建新角色
- 底部 Tab 导航

**空状态：** 人物插画图标 + "还没有角色" + 紫色按钮"创建第一个角色"

**交互：**
- 点击角色卡片 → 进入角色资料详情页
- 点击 ➕ / 虚线卡片 → 进入创建角色页

### 4.6 角色编辑/创建页 (CharacterEditPage)

| 字段 | 类型 | 说明 |
|---|---|---|
| 头像 | 圆形 + 相机按钮 | 点击选择文字/颜色组合 |
| 角色名称 | 文本输入 | 带用户 icon |
| API 提供商 | 下拉选择 | 显示配置状态（已配置/未配置） |
| 具体模型 | 预设选项 + 自定义输入 | 预设常见模型 + 下方自定义输入框 |
| 角色设定 | 多行文本域 | System Prompt |
| 对话风格 | 标签选择 | 友好/专业/幽默/简洁 + 自定义标签 |
| 创造力 | 滑块 | Temperature 0-1，带刻度标注 |
| 多模态 | 开关 | iOS 风格 toggle |

**交互：**
- 头部"保存"按钮，点击保存自动返回上一页
- 每个字段独立验证
- API 提供商切换时，模型列表动态更新

### 4.7 角色详情页

从右上角人像 icon 或点击角色卡片进入：
- 大头像 + 名称 + 状态
- 信息卡片：API 提供商 / 模型 / 风格 / 多模态
- 角色设定全文展示
- 操作按钮：删除角色（红色）、编辑角色

### 4.8 设置页 (SettingsPage)

**API 密钥管理：**
- Deepseek — 闪电图标 + 紫色圆形背景，状态显示
- OpenAI — 品牌图标，状态显示
- Anthropic — 大脑图标，状态显示
- 添加自定义 API — 支持输入 baseUrl + 协议选择

**外观：**
- 主题选择器 — 6 个主题卡片预览，点击切换

**其他：**
- 聊天记录（本地存储状态）
- 清除全部聊天（红色，带确认）
- 关于 Ichat（版本号）

---

## 5. 详细交互设计

### 5.1 长按操作菜单 (Long-press Action Sheet)

**触发：** 在消息气泡上长按 400ms（移动端）或右键（桌面端）。

**菜单内容：**
- 回复 — 引用回复模式（蓝色高亮）
- 复制 — 复制消息文本到剪贴板
- 转存 — 转发到其他角色（对 AI 消息）
- 编辑 — 进入编辑模式（仅自己的消息）
- 删除 — 弹出删除确认（仅自己的消息）

**视觉：**
- 从底部弹出的 Action Sheet（圆角 14px）
- 每个操作项 48px 高度，左侧 icon + 右侧操作名
- 灰色背景蒙层，点击蒙层关闭
- 删除项为红色文字 + 红色 icon

**动画：**
- 蒙层淡入 0.15s
- Action Sheet 从底部滑入（slideUp 0.25s cubic-bezier）

### 5.2 附件面板 (Attachment Sheet)

**触发：** 点击输入框左侧 📎 按钮。

**选项（5 个）：**
1. 相册 — 弹出文件选择器（accept="image/*"，可多选）
2. 文件 — 弹出文件选择器（任意类型）
3. 相机 — 调用 `navigator.mediaDevices`（移动端）
4. 位置 — 调用 `navigator.geolocation`，发送坐标
5. 录音 — 调用 `MediaRecorder`，录制后发送语音

**视觉：**
- 底部弹出面板，上方显示最近 4 张图片缩略图预览（如权限允许）
- 下方 5 个圆形 icon 按钮（60px），带文字说明
- 半透明蒙层背景

**交互：**
- 点击相册/文件 → 弹出文件选择器
- 相册选择后自动上传预览（base64），用户可点击 + 再选或发送
- 位置 → 获取坐标后自动在输入框插入位置文本，需用户确认发送
- 录音 → 开始录制，面板变为录音状态（红色圆形计时器 + 停止按钮 + 取消）
- 点击蒙层或下滑关闭面板

### 5.3 引用回复 (Quote Reply)

**触发：**
- 长按消息 → 选择"回复"
- 消息插入引用预览在输入框上方

**输入框上方引用预览：**
- 左侧蓝色竖条（3px）+ 蓝色"正在回复 XXX" 标签
- 下方显示被引用消息的文本预览（单行截断省略号）
- 右侧 ✕ 按钮取消引用
- 动画：slideUp 0.2s ease

**消息气泡内引用：**
- 用户消息上方显示被引用消息缩略
- 左侧蓝色竖条（3px）+ 蓝色引用来源名称 + 引用 icon
- 文本预览单行截断省略号
- 右下角小字"点击跳转"提示

**点击跳转交互：**
- 点击引用条 → 聊天列表平滑滚动到被引用的原始消息位置
- 原文消息出现蓝色边框（1px）+ 背景闪烁动画
  - 浅色：`flashHighlight` — rgba(47,110,165,0.25) → transparent
  - 深色：`flashHighlightDark` — rgba(104,169,207,0.3) → transparent
- 动画持续 1.2s 淡出后恢复

### 5.4 编辑/删除消息

#### 编辑流程

1. 长按自己的消息 → 选择"编辑"
2. 输入框进入编辑模式：
   - 蓝色"正在编辑"标签 + 铅笔 icon
   - 输入框自动填入原消息内容
   - 右侧显示"取消"按钮
3. 用户修改后点击发送按钮保存
4. 消息气泡原地更新内容
5. 时间旁显示灰色斜体 "edited" 标记
6. 可选：编辑后通知 AI 重新生成回复

#### 删除流程

1. 长按自己的消息 → 选择"删除"
2. 弹出删除确认对话框：
   - 红色垃圾桶 icon
   - "确定要删除这条消息吗？"
   - 取消 / 删除（红色按钮）
   - 可选复选框："同时让 AI 重新回复此消息"
3. 确认后 -> 粉碎动画（0.5s）：
   - 水平拉伸 → 碎片化 → 上下错位 → 缩小消隐
   - 物理模拟纸片撕裂效果
4. 动画结束后从消息列表移除

### 5.5 Toast 提示系统

**4 种类型：**

| 类型 | 颜色 | 场景 | icon |
|---|---|---|---|
| 错误 | 红色 #e53935 | API 连接失败、网络错误 | ⚠️ 三角警告 |
| 警告 | 橙色 #ef6c00 | 模型不支持功能 | ⚠️ 菱形警告 |
| 成功 | 绿色 #2e7d32 | API 连接成功、消息发送成功 | ✓ 勾 |
| 信息 | 蓝色 #1565c0 | 状态通知 | ℹ️ 信息 |

**视觉：**
- 圆角 12px 矩形
- 带 icon + 文字 + 可选操作按钮（如"重试"）
- 右上角 ✕ 关闭按钮
- 阴影：对应颜色的半透明投影（`box-shadow: 0 4px 20px rgba(color, 0.3-0.4)`）

**位置：**
- 顶部 Toast：slideDown 动画，适用于系统级通知
- 底部 Toast：slideUp 动画，覆盖在输入框上方，适用于操作结果

**动画：**
- 进入：slideDown/slideUp 0.3s cubic-bezier(0.32, 0.72, 0, 1)
- 离开：反向淡出 0.2s
- 自动消失：3-5s（错误类型不自动消失，需用户关闭）

### 5.6 加载状态

**骨架屏 (Skeleton)：**
- AI 回复加载时显示灰色占位块
- 圆形 + 矩形组合模拟消息气泡形状
- 脉动动画 `pulse`（opacity 0.4 ↔ 0.8，1.5s）

**发送中状态：**
- 消息气泡半透明（opacity 0.7）
- 右侧显示 ⏳ 或时钟图标

**正在输入：**
- 三点跳动动画（1.4s 循环）+ AI 头像

**发送失败：**
- 消息气泡保留（透明度略低）
- 右侧红色 ⚠️ 图标
- 点击后可重发或删除

### 5.7 空状态设计

**三种空状态：**

| 场景 | 插画 | 文案 | CTA |
|---|---|---|---|
| 聊天列表空 | 浮动消息气泡 icon（蓝色） | "还没有聊天记录" + 引导 | "去创建角色" 按钮 |
| 角色管理空 | 浮动人物 icon（紫色） | "还没有角色" + 引导 | "创建第一个角色" 按钮 |
| 聊天内空对话 | 角色大头像 + 渐变色背景 | 角色名 + 设定摘要 + 风格标签 | "发送第一条消息" 提示 |

**视觉：**
- 居中布局，浮动动画（float 3s ease-in-out）
- icon 带渐变色背景圆形（80px）
- 按钮带匹配色投影效果

### 5.8 聊天内搜索

**进入搜索：**
- 点击导航栏右侧 🔍 icon
- 导航栏变为搜索模式

**搜索模式 UI：**
- 返回箭头 ← | 搜索输入框 | 结果计数（1/3）| ▲ 上一个 | ▼ 下一个
- 输入框半透明背景，白色文字

**搜索结果：**
- 所有匹配文本用黄色背景高亮 `#ffd54f`
- 当前活跃结果用橙色背景 `#ffa726` + 消息气泡橙色边框
- 时间戳旁显示 "当前结果 2/3" 标记

**交互：**
- 实时搜索（每次按键更新）
- ▲/▼ 导航切换结果
- 键盘快捷键（桌面）：Enter = 下一个，Shift+Enter = 上一个，Esc = 退出
- 点击返回箭头退出搜索模式

---

## 6. 主题系统

### 6.1 CSS 变量方案

所有颜色通过 CSS 变量定义，在 `:root` 和 `[data-theme]` 选择器下切换：

```css
:root {
  --header-bg: #2f6ea5;
  --header-text: #ffffff;
  --chat-bg: #e8edf2;
  --message-ai-bg: #ffffff;
  --message-user-bg: #2f6ea5;
  --primary-text: #1a1a1a;
  --secondary-text: #666666;
  /* ... */
}

[data-theme="dark-classic"] {
  --header-bg: #1f2c33;
  --chat-bg: #0e1621;
  --message-ai-bg: #182533;
  --message-user-bg: #2b5278;
  --primary-text: #e8e8e8;
  --secondary-text: #7a8085;
  /* ... */
}
```

### 6.2 6 款主题

| 主题 ID | 名称 | 特点 |
|---|---|---|
| `light-classic` | 经典浅色 | Telegram 默认蓝色风格 |
| `dark-classic` | 经典深色 | Telegram 暗色风格 |
| `night` | 夜间黑 | AMOLED 纯黑背景 |
| `ocean-blue` | 海洋蓝 | 蓝色主色调变体 |
| `twilight-purple` | 暮光紫 | 紫色主色调变体 |
| `mint-green` | 薄荷绿 | 绿色主色调变体 |

---

## 7. UX 动画

### 7.1 页面过渡
- 路由切换：右滑推入 (push) / 左滑返回 (pop)
- 300ms cubic-bezier 弹性动画
- iOS 17 风格导航过渡

### 7.2 消息动画
- 新消息出现：fadeIn + 向上滑动 (300ms)
- 流式输出：逐 token 渲染，光标闪烁
- 打字指示器：三点呼吸动画 (1.4s 循环)

### 7.3 引用跳转动画
- 平滑滚动到原文位置
- 蓝色边框 + 背景闪烁（浅色：rgba(47,110,165,0.25) / 深色：rgba(104,169,207,0.3)）
- 1.2s ease-out 淡出

### 7.4 粉碎删除动画
- 0.5s ease-in
- 水平拉伸 → 缩放抖动 → 碎片化 clip-path → 缩小消隐

### 7.5 Toast 动画
- 进入：slideDown/slideUp 0.3s cubic-bezier(0.32, 0.72, 0, 1)
- 骨架屏：脉冲 1.5s infinite
- 空状态插画：浮动 3s ease-in-out

### 7.6 主题切换
- CSS 变量过渡 `transition: background-color 0.3s, color 0.3s`

---

## 8. 数据持久化

### 8.1 localStorage 键结构

| Key | 内容 | 格式 |
|---|---|---|
| `ichat_api_keys` | API 密钥列表 | JSON array |
| `ichat_characters` | 角色列表 | JSON array |
| `ichat_sessions` | 会话列表 | JSON array |
| `ichat_messages_${sessionId}` | 会话消息 | JSON array |
| `ichat_theme` | 当前主题 ID | string |
| `ichat_settings` | 其他设置 | JSON object |

### 8.2 安全说明
- API 密钥使用 base64 简单编码存储
- 注意：纯前端存储无法做到真正的安全，建议用户勿在共享设备上使用

---

## 9. PWA 配置

### 9.1 Manifest
- name: Ichat
- display: standalone（全屏无浏览器 chrome）
- orientation: portrait
- theme_color: 跟随主题色
- icons: 192px + 512px

### 9.2 Service Worker
- 缓存策略：Network First（优先网络，离线退缓存）
- 缓存静态资源（JS/CSS/字体）
- 不缓存 API 响应

---

## 10. 部署

### GitHub Pages 部署流程
1. `npm run build` 生成 dist 目录
2. 推送 dist 到 gh-pages 分支
3. 或使用 GitHub Actions 自动部署
4. 访问 `https://<username>.github.io/ichat`

### 路由处理
由于 GitHub Pages 不支持 SPA 的 Fallback，需要：
- 使用 HashRouter（推荐，兼容性最好）

---

## 11. 开发阶段

| 阶段 | 内容 |
|---|---|
| Phase 1 | 项目初始化、路由框架、底部导航、主题系统 |
| Phase 2 | 设置页 UI + API 密钥管理 |
| Phase 3 | 角色管理 + 角色编辑页 |
| Phase 4 | 聊天列表 + 聊天界面 + API 调用 + 流式输出 |
| Phase 5 | 长按菜单 + 附件面板 + 引用回复 + 编辑/删除 |
| Phase 6 | 骨架屏 + Toast + 空状态 + 搜索 |
| Phase 7 | 深色主题适配、UI 打磨、动画完善 |
| Phase 8 | PWA 配置、GitHub Pages 部署 |

---

## 12. 未纳入范围 (Out of Scope)

- 用户登录/账号系统
- 多设备聊天记录同步
- 云端存储
- 语音通话/视频
- 端到端加密
- 插件/扩展系统
- 语音消息（P2 待定）
- Emoji 选择器（P2 待定）
- 头像上传（P2 待定）
- 消息转发（P2 待定）
- 消息已读详情（P2 待定）

---

*此文档为设计定稿，后续实现阶段的细节调整以代码为准。*
