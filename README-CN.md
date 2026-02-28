# Web3 Vanna Pro

[English](README.md) | [中文](README-CN.md)

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Python](https://img.shields.io/badge/python-3.9+-blue.svg) ![React](https://img.shields.io/badge/react-19-blue.svg) ![Vanna](https://img.shields.io/badge/AI-Vanna-orange.svg)

<div align="center">
  <img src="sources/screenshot-20260301-032051.png" alt="Web3 Vanna Pro Screenshot 1" width="100%" />
  <br/>
  <img src="sources/screenshot-20260301-032106.png" alt="Web3 Vanna Pro Screenshot 2" width="100%" />
</div>

## 项目介绍

**Web3 Vanna Pro** 是一个企业级的 AI 数据分析平台，能够将自然语言问题转化为可执行的 SQL 查询。它利用大语言模型（LLM）和向量数据库（RAG）技术，弥合了非技术用户与复杂数据库之间的鸿沟。

与简单的演示工具不同，Web3 Vanna Pro 采用了前后端分离的架构（**FastAPI** + **React**），提供了“人机协同”的 SQL 编辑、自动图表可视化以及实时的知识库训练中心等高级功能。

## 功能特性

-   **🤖 智能问答**: 基于 Vanna AI (RAG + LLM) 将自然语言转化为精准 SQL。
-   **🛡️ 安全优先**: 内置 SQL 解析器 (`sqlparse`)，自动拦截高危操作（如 DROP, DELETE 等）。
-   **✍️ 人机协同**: 集成 Monaco Editor，允许用户在执行前审查并修改 AI 生成的 SQL。
-   **📊 自动可视化**: 根据数据特征智能推荐最佳图表类型（柱状图、折线图、饼图、散点图）。
-   **🎓 训练中心**: 专用的领域适配界面。支持添加 DDL、业务文档和问答对，即时提升模型准确率。
-   **🎨 现代 UI**: 基于 Tailwind CSS v4 和 Shadcn/UI 构建的 Web3/赛博朋克风格界面。
-   **📜 历史管理**: 完整的对话历史记录与回溯功能。

## 技术栈

### 前端 (Frontend)
-   **框架**: React 19, Vite 8
-   **语言**: TypeScript
-   **UI 组件库**: Shadcn/UI (Radix UI), Tailwind CSS v4
-   **状态管理**: Zustand
-   **可视化**: Recharts
-   **代码编辑器**: Monaco Editor
-   **网络请求**: Axios

### 后端 (Backend)
-   **框架**: FastAPI, Uvicorn
-   **核心引擎**: Vanna (Text-to-SQL RAG 框架)
-   **向量数据库**: ChromaDB (本地持久化)
-   **数据处理**: Pandas, NumPy
-   **数据库**: MySQL (通过 PyMySQL)
-   **安全检查**: sqlparse

## 架构说明

本项目采用标准的客户端-服务器架构：

1.  **前端**: 处理用户交互、状态管理和页面渲染，向后端 API 发送请求。
2.  **后端 (API 层)**: FastAPI 处理 HTTP 请求、参数校验和安全拦截。
3.  **后端 (AI 引擎)**: Vanna 与 LLM (OpenAI/通义千问) 和向量数据库 (ChromaDB) 交互，生成 SQL。
4.  **数据库**: MySQL 执行经过验证的 SQL 查询。

## 项目结构

```text
text-to-sql-pro/
├── backend/                # Python FastAPI 后端
│   ├── chroma_db/          # 向量数据库存储目录
│   ├── engine.py           # Vanna 及数据库配置
│   ├── main.py             # API 接口及应用入口
│   ├── models.py           # Pydantic 数据模型
│   └── requirements.txt    # Python 依赖列表
├── frontend/               # React 前端
│   ├── src/
│   │   ├── components/     # UI 组件 (聊天、图表、编辑器等)
│   │   ├── services/       # API 接口封装
│   │   ├── store/          # Zustand 状态管理
│   │   └── types/          # TypeScript 类型定义
│   ├── package.json        # 前端依赖配置
│   └── vite.config.ts      # Vite 配置文件
```

## 安装说明

### 环境要求
-   Python 3.9+
-   Node.js 18+
-   MySQL 数据库

### 1. 后端设置

**强烈建议** 使用 `venv` 创建独立的 Python 虚拟环境，以避免依赖冲突。

```bash
cd backend

# 创建虚拟环境 (必须)
python -m venv venv

# 激活虚拟环境
# macOS/Linux:
source venv/bin/activate
# Windows:
# venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入你的 OpenAI Key 和数据库连接信息
```

### 2. 前端设置

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 配置说明

在 `backend/` 目录下创建 `.env` 文件：

```ini
# LLM 配置
OPENAI_API_KEY=your_sk_key
OPENAI_MODEL=gpt-3.5-turbo # 或者 qwen-plus (阿里云 DashScope)

# 或者直接使用 DashScope
# DASHSCOPE_API_KEY=your_dashscope_key

# 数据库配置 (MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database

# 向量数据库路径
CHROMADB_PATH=./chroma_db
```

## 使用指南

1.  **启动后端**:
    ```bash
    cd backend
    python main.py
    ```
2.  **启动前端**:
    ```bash
    cd frontend
    npm run dev
    ```
3.  **访问界面**: 打开浏览器访问 `http://localhost:5173`。
4.  **模型训练**:
    -   点击右上角的 "Console & Training"。
    -   在训练中心添加你的数据库 Schema (DDL)。
    -   添加业务文档（如计算逻辑说明）。
    -   添加特定的“问题-SQL”对进行微调。
5.  **开始分析**: 在聊天框输入问题（例如：“统计销售额最高的前 5 名用户”）。

## 部署说明

### 后端
建议使用 Docker 或 `gunicorn` (配合 Uvicorn workers) 进行生产环境部署。

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### 前端
构建静态资源：

```bash
npm run build
```
使用 Nginx 或其他静态文件服务器托管生成的 `dist/` 目录。

## 路线图

- [ ] 支持 PostgreSQL 和 SQLite 数据库。
- [ ] 用户认证与会话管理系统。
- [ ] 分析结果导出 (CSV/Excel)。
- [ ] 支持多轮对话上下文。

## 贡献指南

欢迎提交 Pull Request。对于重大更改，请先提交 Issue 进行讨论。

## 开源协议

[MIT](LICENSE)
