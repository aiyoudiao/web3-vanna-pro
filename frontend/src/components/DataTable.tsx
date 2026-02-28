import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DataTableProps {
  data: any[];
  columns: string[];
}

const DataTable: React.FC<DataTableProps> = ({ data, columns }) => {
  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-muted-foreground">No data found</div>;
  }

  // Limit display to 50 rows for performance
  const displayData = data.slice(0, 50);
  const hasMore = data.length > 50;

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader className="py-3">
        <CardTitle className="text-sm font-medium">
          Query Results ({data.length} rows)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[300px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-muted/50 backdrop-blur-sm z-10">
              <TableRow className="hover:bg-transparent border-b border-border">
                {columns.map((col) => (
                  <TableHead key={col} className="whitespace-nowrap h-10 font-semibold text-primary">
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayData.map((row, i) => (
                <TableRow key={i} className="hover:bg-muted/30 transition-colors border-b border-border/50">
                  {columns.map((col) => (
                    <TableCell key={`${i}-${col}`} className="whitespace-nowrap py-2 text-foreground/90 font-mono text-xs">
                      {row[col]?.toString() ?? <span className="text-muted-foreground/50 italic">null</span>}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {hasMore && (
          <div className="bg-muted/30 p-2 text-center text-xs text-muted-foreground">
            Showing first 50 rows. Download to see full results.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataTable;
