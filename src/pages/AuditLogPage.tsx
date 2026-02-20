import { useState } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    flexRender,
    type ColumnDef,
    type SortingState,
} from '@tanstack/react-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useAuditLogs } from '@/hooks/useApi';
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, History } from 'lucide-react';
import { format } from 'date-fns';
import type { AuditLog } from '@/types';

const actionVariant: Record<string, 'success' | 'destructive' | 'warning' | 'info' | 'default'> = {
    RECORD_APPROVED: 'success',
    RECORD_REJECTED: 'destructive',
    RECORD_UPDATED: 'warning',
    UPLOAD_CREATED: 'info',
    UPLOAD_VALIDATED: 'info',
    BULK_APPROVE: 'success',
    BULK_REJECT: 'destructive',
};

export function AuditLogPage() {
    const { data: logs = [], isLoading } = useAuditLogs();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');

    const columns: ColumnDef<AuditLog>[] = [
        {
            accessorKey: 'timestamp',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    Timestamp <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(row.getValue('timestamp')), 'MMM d, yyyy h:mm:ss a')}
                </span>
            ),
        },
        {
            accessorKey: 'user',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    User <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => <span className="text-sm">{row.getValue('user')}</span>,
        },
        {
            accessorKey: 'action',
            header: 'Action',
            cell: ({ row }) => {
                const action = row.getValue('action') as string;
                return (
                    <Badge variant={actionVariant[action] || 'default'}>
                        {action.replace(/_/g, ' ')}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'recordId',
            header: 'Record ID',
            cell: ({ row }) => (
                <span className="font-mono text-xs">{row.getValue('recordId') || '—'}</span>
            ),
        },
        {
            accessorKey: 'uploadId',
            header: 'Upload ID',
            cell: ({ row }) => (
                <span className="font-mono text-xs">{row.getValue('uploadId')}</span>
            ),
        },
    ];

    const table = useReactTable({
        data: logs,
        columns,
        state: { sorting, globalFilter },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 15 } },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                    <History className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold">Audit Log</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Track all billing review activities
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Activity Log</CardTitle>
                        <div className="relative w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search logs..."
                                value={globalFilter}
                                onChange={(e) => setGlobalFilter(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Skeleton key={i} className="h-12 w-full" />
                            ))}
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <TableRow key={headerGroup.id}>
                                            {headerGroup.headers.map((header) => (
                                                <TableHead key={header.id}>
                                                    {header.isPlaceholder
                                                        ? null
                                                        : flexRender(header.column.columnDef.header, header.getContext())}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableHeader>
                                <TableBody>
                                    {table.getRowModel().rows.length ? (
                                        table.getRowModel().rows.map((row) => (
                                            <TableRow key={row.id}>
                                                {row.getVisibleCells().map((cell) => (
                                                    <TableCell key={cell.id}>
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                                                No audit logs found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            <div className="flex items-center justify-between pt-4">
                                <p className="text-sm text-muted-foreground">
                                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ·{' '}
                                    {table.getFilteredRowModel().rows.length} total entries
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => table.previousPage()}
                                        disabled={!table.getCanPreviousPage()}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => table.nextPage()}
                                        disabled={!table.getCanNextPage()}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
