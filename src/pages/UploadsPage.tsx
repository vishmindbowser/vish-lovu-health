import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useUploads } from '@/hooks/useApi';
import { Plus, Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import type { Upload, UploadStatus } from '@/types';

const statusVariant: Record<UploadStatus, 'info' | 'warning' | 'success' | 'default'> = {
    UPLOADED: 'info',
    VALIDATED: 'warning',
    READY_FOR_REVIEW: 'warning',
    SUBMITTED: 'success',
};

export function UploadsPage() {
    const navigate = useNavigate();
    const { data: uploads = [], isLoading } = useUploads();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');

    const columns: ColumnDef<Upload>[] = [
        {
            accessorKey: 'id',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    Upload ID <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => <span className="font-mono text-xs">{row.getValue('id')}</span>,
        },
        {
            accessorKey: 'fileName',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    File Name <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => <span className="font-medium">{row.getValue('fileName')}</span>,
        },
        {
            accessorKey: 'uploadedAt',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    Upload Date <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {format(new Date(row.getValue('uploadedAt')), 'MMM d, yyyy h:mm a')}
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.getValue('status') as UploadStatus;
                return <Badge variant={statusVariant[status]}>{status.replace(/_/g, ' ')}</Badge>;
            },
        },
        {
            accessorKey: 'totalRecords',
            header: 'Total Records',
            cell: ({ row }) => <span className="text-center">{row.getValue('totalRecords')}</span>,
        },
        {
            accessorKey: 'approvedCount',
            header: 'Approved',
            cell: ({ row }) => (
                <span className="text-emerald-600 font-medium">{row.getValue('approvedCount')}</span>
            ),
        },
        {
            accessorKey: 'rejectedCount',
            header: 'Rejected',
            cell: ({ row }) => (
                <span className="text-red-600 font-medium">{row.getValue('rejectedCount')}</span>
            ),
        },
        {
            id: 'actions',
            header: 'Action',
            cell: ({ row }) => (
                <Button variant="outline" size="sm" onClick={() => navigate(`/uploads/${row.original.id}`)}>
                    View
                </Button>
            ),
        },
    ];

    const table = useReactTable({
        data: uploads,
        columns,
        state: { sorting, globalFilter },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Uploads</h2>
                    <p className="text-sm text-muted-foreground mt-1">Manage your CSV billing uploads</p>
                </div>
                <Button onClick={() => navigate('/uploads/new')}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Upload
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">All Uploads</CardTitle>
                        <div className="relative w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search uploads..."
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
                                                No uploads found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            <div className="flex items-center justify-between pt-4">
                                <p className="text-sm text-muted-foreground">
                                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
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
