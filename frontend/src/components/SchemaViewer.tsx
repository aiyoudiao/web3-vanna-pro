import React, { useEffect, useState } from 'react';
import { chatApi } from '@/services/api';
import { SchemaInfo } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, FileText, Code } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

const SchemaViewer: React.FC = () => {
  const [schema, setSchema] = useState<SchemaInfo | null>(null);

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        const data = await chatApi.getSchema();
        setSchema(data);
      } catch (error) {
        console.error('Failed to fetch schema', error);
      }
    };
    fetchSchema();
  }, []);

  if (!schema) return <div className="p-4 text-sm text-muted-foreground">Loading schema...</div>;

  return (
    <Card className="h-full border-0 shadow-none rounded-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Database className="h-5 w-5" />
          Data Schema
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Badge variant="outline" className="flex gap-1">
            <Code className="h-3 w-3" /> {schema.ddl_count} DDL
          </Badge>
          <Badge variant="outline" className="flex gap-1">
            <FileText className="h-3 w-3" /> {schema.doc_count} Docs
          </Badge>
        </div>
        
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4">
            {schema.tables.map((table) => (
              <div key={table} className="border rounded-md p-3">
                <div className="font-medium text-sm flex items-center gap-2">
                  <Database className="h-4 w-4 text-muted-foreground" />
                  {table}
                </div>
                {/* 
                  If we had columns info, we could list them here. 
                  For now, we just list table names as per API response.
                */}
              </div>
            ))}
            {schema.tables.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-8">
                No tables found. Train some DDL to get started.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default SchemaViewer;
