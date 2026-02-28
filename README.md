# Web3 Vanna Pro

[English](README.md) | [中文](README-CN.md)

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Python](https://img.shields.io/badge/python-3.9+-blue.svg) ![React](https://img.shields.io/badge/react-19-blue.svg) ![Vanna](https://img.shields.io/badge/AI-Vanna-orange.svg)

<div align="center">
  <img src="sources/screenshot-20260301-032051.png" alt="Web3 Vanna Pro Screenshot 1" width="100%" />
  <br/>
  <img src="sources/screenshot-20260301-032106.png" alt="Web3 Vanna Pro Screenshot 2" width="100%" />
</div>

## Introduction

**Web3 Vanna Pro** is an enterprise-grade AI data analysis platform that transforms natural language questions into executable SQL queries. It bridges the gap between non-technical users and complex databases by leveraging Large Language Models (LLMs) and Vector Databases (RAG).

Unlike simple demo tools, Web3 Vanna Pro features a completely separated architecture with a **FastAPI** backend and a **React** frontend, offering advanced capabilities like human-in-the-loop SQL editing, automatic chart visualization, and a real-time knowledge training center.

## Features

-   **🤖 Intelligent Q&A**: Converts natural language to SQL using Vanna AI (RAG + LLM).
-   **🛡️ Security First**: Built-in SQL parser (`sqlparse`) to block dangerous operations (DROP, DELETE, etc.).
-   **✍️ Human-in-the-Loop**: Integrated Monaco Editor allows users to review and modify SQL before execution.
-   **📊 Auto-Visualization**: Intelligent data visualization that automatically selects the best chart type (Bar, Line, Pie, Scatter) based on data characteristics.
-   **🎓 Training Center**: A dedicated UI for domain adaptation. Add DDL, documentation, and Q&A pairs to improve model accuracy instantly.
-   **🎨 Modern UI**: Web3/Cyberpunk styled interface built with Tailwind CSS v4 and Shadcn/UI.
-   **📜 History Management**: Full chat history tracking and restoration.

## Tech Stack

### Frontend
-   **Framework**: React 19, Vite 8
-   **Language**: TypeScript
-   **UI Library**: Shadcn/UI (Radix UI), Tailwind CSS v4
-   **State Management**: Zustand
-   **Visualization**: Recharts
-   **Code Editor**: Monaco Editor
-   **Network**: Axios

### Backend
-   **Framework**: FastAPI, Uvicorn
-   **Core Engine**: Vanna (RAG framework for SQL)
-   **Vector DB**: ChromaDB (Local persistence)
-   **Data Processing**: Pandas, NumPy
-   **Database**: MySQL (via PyMySQL)
-   **Safety**: sqlparse

## Architecture

The project follows a standard client-server architecture:

1.  **Frontend**: Handles user interaction, state management, and rendering. Sends requests to the backend API.
2.  **Backend (API Layer)**: FastAPI handles HTTP requests, input validation, and security checks.
3.  **Backend (AI Engine)**: Vanna interacts with the LLM (OpenAI/DashScope) and Vector DB (ChromaDB) to generate SQL.
4.  **Database**: MySQL executes the generated/validated SQL queries.

## Project Structure

```text
text-to-sql-pro/
├── backend/                # Python FastAPI Backend
│   ├── chroma_db/          # Vector database storage
│   ├── engine.py           # Vanna & Database configuration
│   ├── main.py             # API endpoints & application entry
│   ├── models.py           # Pydantic data models
│   └── requirements.txt    # Python dependencies
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # UI Components (Chat, Charts, Editor)
│   │   ├── services/       # API integration
│   │   ├── store/          # Zustand state management
│   │   └── types/          # TypeScript definitions
│   ├── package.json        # Frontend dependencies
│   └── vite.config.ts      # Vite configuration
```

## Installation

### Installation

#### Prerequisites
-   Python 3.9+
-   Node.js 18+
-   MySQL Database

#### 1. Backend Setup

It is **highly recommended** to use `venv` to create an isolated Python environment to avoid dependency conflicts.

```bash
cd backend

# Create virtual environment (Required)
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your OpenAI API Key and MySQL credentials
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Configuration

Create a `.env` file in the `backend/` directory:

```ini
# LLM Configuration
OPENAI_API_KEY=your_sk_key
OPENAI_MODEL=gpt-3.5-turbo # or qwen-plus for DashScope

# Or use DashScope directly
# DASHSCOPE_API_KEY=your_dashscope_key

# Database Configuration (MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database

# Vector Store
CHROMADB_PATH=./chroma_db
```

## Usage

1.  **Start the Backend**:
    ```bash
    cd backend
    python main.py
    ```
2.  **Start the Frontend**:
    ```bash
    cd frontend
    npm run dev
    ```
3.  **Access the UI**: Open `http://localhost:5173`.
4.  **Train the Model**:
    -   Click "Console & Training" in the top right.
    -   Add your database Schema (DDL).
    -   Add Business Documentation.
    -   Add specific Question-SQL pairs.
5.  **Start Analysis**: Type your question in the chat bar (e.g., "Show me the top 5 users by sales").

## Deployment

### Backend
Recommended to use Docker or a process manager like `supervisor` / `gunicorn` (with Uvicorn workers).

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Frontend
Build the static assets:

```bash
npm run build
```
Serve the `dist/` folder using Nginx or any static file server.

## Roadmap

- [ ] Support for PostgreSQL and SQLite.
- [ ] User authentication and session management.
- [ ] Export analysis results to CSV/Excel.
- [ ] Multi-turn conversation context support.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[MIT](LICENSE)
