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
            <TableHeader className="sticky top-0 bg-secondary">
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col} className="whitespace-nowrap">
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayData.map((row, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={`${i}-${col}`} className="whitespace-nowrap">
                      {row[col]?.toString() ?? <span className="text-muted-foreground italic">null</span>}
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
