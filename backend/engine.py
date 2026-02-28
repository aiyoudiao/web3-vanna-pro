import os
import pandas as pd
from vanna.openai import OpenAI_Chat
from vanna.chromadb import ChromaDB_VectorStore
from openai import OpenAI
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

class MyVanna(ChromaDB_VectorStore, OpenAI_Chat):
    def __init__(self, config=None):
        # 初始化 ChromaDB_VectorStore
        # path: ChromaDB 持久化存储路径
        ChromaDB_VectorStore.__init__(self, config={'path': os.getenv('CHROMADB_PATH', './chroma_db')})

        # 检查是否配置了 DashScope Key (阿里云兼容)
        dashscope_key = os.getenv("DASHSCOPE_API_KEY")
        openai_key = os.getenv("OPENAI_API_KEY")
        
        if dashscope_key:
            # 使用阿里云 DashScope 配置
            self.client = OpenAI(
                base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
                api_key=dashscope_key
            )
            model_name = os.getenv('OPENAI_MODEL', 'qwen-plus')
        elif openai_key:
            # 使用标准 OpenAI 配置
            # client 会在 OpenAI_Chat 内部初始化，或者我们可以显式传递
            # 这里如果不传 client，OpenAI_Chat 会自己找 env 里的 OPENAI_API_KEY
            model_name = os.getenv('OPENAI_MODEL', 'gpt-3.5-turbo')
        else:
            print("Warning: Neither DASHSCOPE_API_KEY nor OPENAI_API_KEY found.")
            model_name = 'gpt-3.5-turbo' # Default fallback

        # 初始化 OpenAI_Chat
        OpenAI_Chat.__init__(self, config={
            'model': model_name,
        })

def setup_vanna():
    """
    初始化 Vanna 实例并连接数据库
    """
    vn = MyVanna()
    
    # 连接 MySQL 数据库
    # 强烈建议在生产环境使用只读账号
    try:
        vn.connect_to_mysql(
            host=os.getenv('DB_HOST', 'localhost'),
            dbname=os.getenv('DB_NAME', 'test'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            port=int(os.getenv('DB_PORT', 3306))
        )
        print("Successfully connected to MySQL database.")
    except Exception as e:
        print(f"Error connecting to database: {e}")
    
    return vn

# 创建全局 Vanna 实例
vn = setup_vanna()
