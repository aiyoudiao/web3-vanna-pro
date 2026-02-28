export interface SqlResult {
  data: any[];
  columns: string[];
  error?: string;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'scatter' | 'area';

export interface ChatResponse {
  sql: string;
  data: any[];
  columns: string[];
  chart_suggestion?: string;
  error?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content?: string;
  sql?: string;
  data?: any[];
  columns?: string[];
  chartType?: ChartType;
  error?: string;
  timestamp: number;
  isLoading?: boolean;
}

export interface HistoryItem {
  id: string;
  question: string;
  sql: string;
  timestamp: number;
}

export interface SchemaInfo {
  tables: string[];
  ddl_count: number;
  doc_count: number;
  sql_count: number;
}
