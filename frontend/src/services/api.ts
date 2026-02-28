import axios from 'axios';
import { ChatResponse, SqlResult, SchemaInfo, HistoryItem } from '../types';
import { toast } from 'sonner';

// 创建 axios 实例
const api = axios.create({
  baseURL: 'http://localhost:8000/api', // 根据实际后端地址配置
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加 token
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // 全局错误处理
    const message = error.response?.data?.detail || error.message || '请求失败';
    toast.error(`Error: ${message}`);
    return Promise.reject(error);
  }
);

export const chatApi = {
  ask: async (question: string): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>('/chat', { question });
    return response.data;
  },

  runSql: async (sql: string): Promise<SqlResult> => {
    const response = await api.post<SqlResult>('/run_sql', { sql });
    return response.data;
  },

  getSchema: async (): Promise<SchemaInfo> => {
    const response = await api.get<SchemaInfo>('/schema');
    return response.data;
  },

  getHistory: async (): Promise<HistoryItem[]> => {
    const response = await api.get<HistoryItem[]>('/history');
    return response.data;
  },

  trainDdl: async (ddl: string) => {
    return api.post('/train/ddl', { ddl });
  },

  trainDoc: async (documentation: string) => {
    return api.post('/train/documentation', { documentation });
  },

  trainQuestionSql: async (question: string, sql: string) => {
    return api.post('/train/question_sql', { question, sql });
  },
};

export default api;
