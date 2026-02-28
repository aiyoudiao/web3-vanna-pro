from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict, Union

# 请求模型
class ChatRequest(BaseModel):
    question: str = Field(..., description="用户输入的自然语言问题")

class RunSqlRequest(BaseModel):
    sql: str = Field(..., description="要执行的 SQL 语句")

class TrainDdlRequest(BaseModel):
    ddl: str = Field(..., description="要训练的 DDL 语句")

class TrainDocRequest(BaseModel):
    documentation: str = Field(..., description="要训练的业务文档")

class TrainQuestionSqlRequest(BaseModel):
    question: str = Field(..., description="问题")
    sql: str = Field(..., description="对应的正确 SQL")

# 响应模型
class ChatResponse(BaseModel):
    sql: str = Field(..., description="生成的 SQL")
    data: List[Dict[str, Any]] = Field(..., description="查询结果数据")
    columns: List[str] = Field(..., description="列名列表")
    chart_suggestion: Optional[str] = Field(None, description="建议的图表类型 (bar, line, pie, scatter, etc.)")
    error: Optional[str] = Field(None, description="错误信息")

class RunSqlResponse(BaseModel):
    data: List[Dict[str, Any]] = Field(default=[], description="查询结果数据")
    columns: List[str] = Field(default=[], description="列名列表")
    error: Optional[str] = Field(None, description="执行错误信息")

class SchemaResponse(BaseModel):
    tables: List[str] = Field(..., description="已知的表名列表")
    ddl_count: int = Field(..., description="已训练的 DDL 数量")
    doc_count: int = Field(..., description="已训练的文档数量")
    sql_count: int = Field(..., description="已训练的 SQL 对数量")

class HistoryItem(BaseModel):
    id: str
    question: str
    sql: str
    timestamp: float
