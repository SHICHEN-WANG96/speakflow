# AI 纠错功能配置

## 概述

SpeakFlow 使用 AI 大模型进行语法纠错。当用户回答错误时，系统会调用 AI 来分析错误类型并给出解释。

## 支持的 AI 提供商

| 提供商 | 端点 | 说明 |
|--------|------|------|
| **MiniMax** | `https://api.minimaxi.com/v1` | 推荐，中国区速度快 |
| **NVIDIA** | `https://integrate.api.nvidia.com/v1` | 免费额度（Llama3.1等） |

---

## 方案一：MiniMax（推荐）

### 1. 获取 API Key

1. 访问 [MiniMax 开放平台](https://www.minimaxi.com/)
2. 注册并登录账号
3. 进入「账户中心」→「接口密钥」
4. 创建新密钥（格式：`sk-xxx`）

### 2. 配置环境变量

在 `speakflow` 目录下创建 `.env.local` 文件：

```env
MINIMAX_API_KEY=your_minimax_api_key_here
MINIMAX_MODEL=MiniMax-M2.5
```

### 3. 可用模型

| 模型 | 说明 |
|------|------|
| `MiniMax-M2.5` | 最新旗舰模型（推荐） |
| `MiniMax-M2.1` | 高性价比 |
| `MiniMax-M2` | 基础版 |

---

## 方案二：NVIDIA（免费额度）

### 1. 获取 API Key

1. 访问 [NVIDIA Build](https://build.nvidia.com/)
2. 使用邮箱/手机号注册
3. 进入「API Keys」页面
4. 创建密钥（格式：`nvapi-xxx`）

### 2. 配置环境变量

```env
NVIDIA_API_KEY=your_nvidia_api_key_here
NVIDIA_MODEL=nvidia/llama3.1-nemotron-70b-instruct
```

### 3. 免费模型

| 模型 | 说明 |
|------|------|
| `nvidia/llama3.1-nemotron-70b-instruct` | 70B 大模型（推荐） |
| `nvidia/llama-3.1-nemotron-8b-instruct` | 8B 轻量版 |
| `meta/llama-3.1-405b-instruct` | 405B 超大模型 |

---

## 方案三：OpenAI（国际用户）

```env
OPENAI_API_KEY=sk-xxx
OPENAI_MODEL=gpt-4o-mini
```

---

## 配置示例 (.env.local)

```env
# MiniMax（推荐中国用户）
MINIMAX_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
MINIMAX_MODEL=MiniMax-M2.5

# 或 NVIDIA（免费额度）
# NVIDIA_API_KEY=nvapi-xxx
# NVIDIA_MODEL=nvidia/llama3.1-nemotron-70b-instruct

# 或 OpenAI
# OPENAI_API_KEY=sk-xxx
# OPENAI_MODEL=gpt-4o-mini
```

---

## 验证配置

重启开发服务器后，终端会显示 AI 服务状态：

```
AI Correction Service:
- MiniMax: ✅ configured (MiniMax-M2.5)
- NVIDIA: ❌ not configured
```

---

## 成本说明

| 提供商 | 免费额度 | 价格 |
|--------|----------|------|
| MiniMax | 赠送额度 | ¥0.01/千tokens |
| NVIDIA | 100万 tokens/月 | 免费 |
| OpenAI | $5 免费额度 | $0.075/百万 tokens |

---

## 纠错效果示例

当用户回答错误时，AI 会返回：

```json
{
  "is_correct": false,
  "error_type": "word_choice",
  "user_error": "使用了 'book' 而非更地道的表达",
  "corrected": "reserve",
  "explanation": "'reserve a table' 是餐厅预订座位的固定搭配",
  "example": "I'd like to reserve a table for two, please."
}
```
