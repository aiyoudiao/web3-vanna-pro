import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Button } from '@/components/ui/button';
import { Play, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface SqlEditorProps {
  initialSql: string;
  onRun: (sql: string) => void;
  isLoading?: boolean;
}

const SqlEditor: React.FC<SqlEditorProps> = ({ initialSql, onRun, isLoading }) => {
  const [sql, setSql] = useState(initialSql);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(sql);
    setCopied(true);
    toast.success('SQL copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-md border bg-card text-card-foreground shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2">
        <span className="text-xs font-medium text-muted-foreground">SQL Editor</span>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleCopy}
            title="Copy SQL"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="default"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => onRun(sql)}
            disabled={isLoading}
          >
            <Play className="mr-1 h-3 w-3" />
            {isLoading ? 'Running...' : 'Run'}
          </Button>
        </div>
      </div>
      <div className="h-[200px] w-full">
        <Editor
          height="100%"
          defaultLanguage="sql"
          value={sql}
          onChange={(value) => setSql(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            padding: { top: 10, bottom: 10 },
          }}
        />
      </div>
    </div>
  );
};

export default SqlEditor;
