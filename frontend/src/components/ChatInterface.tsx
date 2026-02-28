import React, { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import { chatApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Send, Bot, User, RefreshCw, AlertCircle } from 'lucide-react';
import SqlEditor from './SqlEditor';
import DataTable from './DataTable';
import ChartBuilder from './ChartBuilder';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Message } from '@/types';
import { cn } from '@/lib/utils';

const ChatInterface: React.FC = () => {
  const { messages, isLoading, addMessage, updateMessage, setLoading } = useChatStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };
    addMessage(userMsg);
    setInput('');
    setLoading(true);

    const aiMsgId = (Date.now() + 1).toString();
    addMessage({
      id: aiMsgId,
      role: 'ai',
      timestamp: Date.now(),
      isLoading: true,
    });

    try {
      const response = await chatApi.ask(userMsg.content!);
      
      updateMessage(aiMsgId, {
        isLoading: false,
        sql: response.sql,
        data: response.data,
        columns: response.columns,
        chartType: (response.chart_suggestion as any) || 'bar',
        error: response.error,
      });
    } catch (error: any) {
      updateMessage(aiMsgId, {
        isLoading: false,
        error: error.message || 'Failed to generate response',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRunSql = async (messageId: string, sql: string) => {
    // Set local loading state for this message if possible, or global
    // For simplicity, we use global loading but we should ideally track per message
    // But since we can only edit one at a time, global is okay-ish.
    // Better: update message to show it's re-running.
    updateMessage(messageId, { isLoading: true, error: undefined });
    
    try {
      const result = await chatApi.runSql(sql);
      updateMessage(messageId, {
        isLoading: false,
        sql: sql, // Update SQL in case it was changed
        data: result.data,
        columns: result.columns,
        error: result.error,
        // Keep existing chart type or re-evaluate? 
        // We keep existing for now unless we implement client-side heuristic re-run
      });
      toast.success('SQL executed successfully');
    } catch (error: any) {
      updateMessage(messageId, {
        isLoading: false,
        error: error.message || 'Failed to execute SQL',
      });
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6 max-w-4xl mx-auto pb-4" ref={scrollRef}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === 'ai' && (
                <div className="mt-1 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
              )}
              
              <div
                className={cn(
                  "rounded-lg px-4 py-3 max-w-[85%] space-y-3",
                  msg.role === 'user'
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 border"
                )}
              >
                {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                
                {msg.isLoading && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                )}

                {msg.error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{msg.error}</AlertDescription>
                  </Alert>
                )}

                {msg.role === 'ai' && !msg.isLoading && !msg.error && msg.sql && (
                  <>
                    <div className="w-full min-w-[600px]">
                      <SqlEditor
                        initialSql={msg.sql}
                        onRun={(newSql) => handleRunSql(msg.id, newSql)}
                      />
                    </div>

                    {msg.data && msg.columns && (
                      <>
                        <DataTable data={msg.data} columns={msg.columns} />
                        <ChartBuilder
                          data={msg.data}
                          columns={msg.columns}
                          initialChartType={msg.chartType}
                        />
                      </>
                    )}
                  </>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="mt-1 h-8 w-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="border-t bg-background p-4">
        <div className="max-w-4xl mx-auto flex gap-2">
          <Input
            placeholder="Ask a question about your data..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
