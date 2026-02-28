import React, { useEffect, useCallback } from "react";
import { useChatStore } from "@/store/chatStore";
import { chatApi } from "@/services/api";
import { HistoryItem } from "@/types";
import { Button } from "@/components/ui/button";
import { History, Plus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const HistorySidebar: React.FC = () => {
  const { history, setHistory, addMessage, clearMessages } = useChatStore();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await chatApi.getHistory();
        setHistory(data);
      } catch (error) {
        console.error("Failed to fetch history", error);
      }
    };
    fetchHistory();
  }, [setHistory]);

  const handleSelectHistory = useCallback(
    (item: HistoryItem) => {
      // ... logic same as before but without closing sheet
      const now = Date.now();
      addMessage({
        id: now.toString(),
        role: "user",
        content: item.question,
        timestamp: now,
      });
      addMessage({
        id: (now + 1).toString(),
        role: "ai",
        sql: item.sql,
        timestamp: now,
      });
    },
    [addMessage],
  );

  const handleNewChat = () => {
    clearMessages();
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="flex flex-col h-full bg-muted/10 border-r">
      <div className="p-4 border-b flex items-center justify-between shrink-0 h-14">
        <div className="flex items-center gap-2 font-semibold">
          <History className="h-4 w-4" />
          <span>History</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNewChat}
          title="New Chat"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-1 p-3 rounded-lg hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all border border-transparent hover:border-border text-left group"
              onClick={() => handleSelectHistory(item)}
            >
              <div className="font-medium text-sm line-clamp-2 leading-tight">
                {item.question}
              </div>
              <div className="text-[10px] text-muted-foreground group-hover:text-accent-foreground/70">
                {formatTime(item.timestamp)}
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <div className="text-center text-sm text-muted-foreground py-8">
              No history yet.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default HistorySidebar;
