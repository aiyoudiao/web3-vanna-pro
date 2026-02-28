from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import sqlparse
import logging
import time
import uuid
from typing import List, Dict, Any

from engine import vn
from models import (
    ChatRequest, ChatResponse, RunSqlRequest, RunSqlResponse,
    TrainDdlRequest, TrainDocRequest, TrainQuestionSqlRequest,
    SchemaResponse, HistoryItem
)

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Text-to-SQL Pro API", version="1.0.0")

# 配置 CORS
origins = [
    "http://localhost:5173",  # Vite 默认端口
    "http://localhost:3000",
    "*" # 开发阶段允许所有
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 简单的内存历史记录存储 (实际生产应使用数据库)
chat_history: List[HistoryItem] = []

def is_safe_sql(sql: str) -> bool:
    """
    使用 sqlparse 检查 SQL 是否包含危险关键字。
    只允许 SELECT, SHOW, DESCRIBE 等读操作。
    """
    parsed = sqlparse.parse(sql)
    for statement in parsed:
        type_ = statement.get_type()
        if type_ not in ('SELECT', 'UNKNOWN'): # UNKNOWN sometimes happens for complex queries, but usually safe to check keywords
            # 进一步检查关键字
            # sqlparse get_type 不一定准确，手动检查关键字
            pass
            
    # 强制检查高危关键字
    forbidden_keywords = [
        'DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'INSERT', 'UPDATE', 
        'GRANT', 'REVOKE', 'CREATE', 'REPLACE'
    ]
    
    sql_upper = sql.upper()
    for keyword in forbidden_keywords:
        # 简单的字符串匹配可能误杀 (例如 SELECT * FROM drop_table)，
        # 但为了安全起见，我们先用 sqlparse 的 token 检查更稳妥，
        # 或者使用更严格的正则。这里使用 sqlparse token 遍历。
        pass

    # 使用 sqlparse token 遍历检查
    for statement in parsed:
        for token in statement.flatten():
            if token.ttype == sqlparse.tokens.Keyword.DML and token.value.upper() in ['INSERT', 'UPDATE', 'DELETE']:
                return False
            if token.ttype == sqlparse.tokens.Keyword.DDL:
                return False
            # 额外检查
            if token.value.upper() in forbidden_keywords:
                # 这种检查可能过于严格，但对于 text-to-sql 场景，通常只需要 SELECT
                # 我们允许 SELECT 中包含这些词作为列名吗？
                # 如果是作为列名，ttype 通常是 Name 或 Identifier
                # 这里为了演示安全性，采用较严格的策略：
                # 如果关键字作为 Keyword 出现，则禁止。
                if token.ttype in [sqlparse.tokens.Keyword, sqlparse.tokens.Keyword.DML, sqlparse.tokens.Keyword.DDL]:
                     return False
                     
    return True

def suggest_chart_type(df: pd.DataFrame) -> str:
    """
    根据 DataFrame 的列类型建议图表类型
    """
    if df.empty:
        return "table"
        
    columns = df.columns.tolist()
    dtypes = df.dtypes
    
    # 检查是否有时间列
    has_time = any(pd.api.types.is_datetime64_any_dtype(dtypes[col]) for col in columns)
    # 检查数值列数量
    numeric_cols = [col for col in columns if pd.api.types.is_numeric_dtype(dtypes[col])]
    # 检查字符串/类别列数量
    string_cols = [col for col in columns if pd.api.types.is_string_dtype(dtypes[col]) or pd.api.types.is_object_dtype(dtypes[col])]
    
    if has_time and len(numeric_cols) >= 1:
        return "line"
    elif len(string_cols) >= 1 and len(numeric_cols) >= 1:
        # 如果字符串列唯一值较少，可能是饼图
        if df[string_cols[0]].nunique() < 10 and len(numeric_cols) == 1:
            return "pie"
        return "bar"
    elif len(numeric_cols) >= 2:
        return "scatter"
        
    return "table"

def df_to_json(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """
    将 DataFrame 转换为前端友好的 JSON 格式，处理日期时间
    """
    # 将 NaN 替换为 None (JSON null)
    df = df.where(pd.notnull(df), None)
    
    # 处理日期时间对象，转换为字符串
    for col in df.columns:
        if pd.api.types.is_datetime64_any_dtype(df[col]):
            df[col] = df[col].dt.strftime('%Y-%m-%d %H:%M:%S')
            
    return df.to_dict(orient='records')

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # 1. 生成 SQL
        sql = vn.generate_sql(question=request.question)
        if not sql:
            return JSONResponse(status_code=400, content={"detail": "无法生成 SQL，请尝试更清晰的问题。"})
            
        # 2. 执行 SQL
        # 注意：这里也应该应用 is_safe_sql，尽管 SQL 是 AI 生成的
        if not is_safe_sql(sql):
             return JSONResponse(status_code=400, content={"detail": "AI 生成了潜在的不安全 SQL，已被拦截。"})

        try:
            df = vn.run_sql(sql)
        except Exception as e:
            return ChatResponse(
                sql=sql,
                data=[],
                columns=[],
                error=f"SQL 执行错误: {str(e)}"
            )

        # 3. 建议图表
        chart_type = suggest_chart_type(df)
        
        # 4. 序列化数据
        data = df_to_json(df)
        columns = df.columns.tolist()
        
        # 5. 记录历史
        chat_history.append(HistoryItem(
            id=str(uuid.uuid4()),
            question=request.question,
            sql=sql,
            timestamp=time.time()
        ))
        
        return ChatResponse(
            sql=sql,
            data=data,
            columns=columns,
            chart_suggestion=chart_type
        )
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/run_sql", response_model=RunSqlResponse)
async def run_sql_endpoint(request: RunSqlRequest):
    # 安全检查
    if not is_safe_sql(request.sql):
        raise HTTPException(status_code=403, detail="禁止执行非 SELECT 语句或包含危险关键字的 SQL。")
        
    try:
        df = vn.run_sql(request.sql)
        if df is None:
             return RunSqlResponse(data=[], columns=[])
             
        data = df_to_json(df)
        columns = df.columns.tolist()
        return RunSqlResponse(data=data, columns=columns)
    except Exception as e:
        return RunSqlResponse(data=[], columns=[], error=str(e))

@app.post("/api/train/ddl")
async def train_ddl(request: TrainDdlRequest):
    try:
        vn.train(ddl=request.ddl)
        return {"detail": "DDL 训练成功 (立即生效)"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/train/documentation")
async def train_documentation(request: TrainDocRequest):
    try:
        vn.train(documentation=request.documentation)
        return {"detail": "文档训练成功 (立即生效)"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/train/question_sql")
async def train_question_sql(request: TrainQuestionSqlRequest):
    try:
        vn.train(question=request.question, sql=request.sql)
        return {"detail": "问答对训练成功 (立即生效)"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/schema", response_model=SchemaResponse)
async def get_schema():
    try:
        # 获取训练数据统计
        training_data = vn.get_training_data()
        
        if training_data is None or training_data.empty:
            return SchemaResponse(tables=[], ddl_count=0, doc_count=0, sql_count=0)
            
        # 统计不同类型的训练数据
        # Vanna 的 training_data 通常包含 'training_data_type' 列
        ddl_count = len(training_data[training_data['training_data_type'] == 'ddl'])
        doc_count = len(training_data[training_data['training_data_type'] == 'documentation'])
        sql_count = len(training_data[training_data['training_data_type'] == 'sql'])
        
        # 尝试从 DDL 中提取表名 (这里简化处理，Vanna 没有直接 API 获取"已训练的表名列表")
        # 我们可以返回数据库中的所有表，或者尝试解析 DDL
        # 为了简单，我们调用数据库获取所有表
        try:
            df_tables = vn.run_sql("SHOW TABLES;")
            tables = df_tables.iloc[:, 0].tolist() if df_tables is not None else []
        except:
            tables = []
            
        return SchemaResponse(
            tables=tables,
            ddl_count=ddl_count,
            doc_count=doc_count,
            sql_count=sql_count
        )
    except Exception as e:
        logger.error(f"Get schema error: {e}")
        # Return empty safe response
        return SchemaResponse(tables=[], ddl_count=0, doc_count=0, sql_count=0)

@app.get("/api/history", response_model=List[HistoryItem])
async def get_history():
    return sorted(chat_history, key=lambda x: x.timestamp, reverse=True)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
