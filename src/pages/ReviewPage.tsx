import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    flexRender,
    type ColumnDef,
    type SortingState,
    type RowSelectionState,
} from '@tanstack/react-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { EditRecordDialog } from '@/components/review/EditRecordDialog';
import {
    useRecords,
    useUpload,
    useUpdateRecord,
    useApproveRecord,
    useRejectRecord,
    useBulkApproveRecords,
    useBulkRejectRecords,
} from '@/hooks/useApi';
import {
    ArrowLeft,
    Search,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle,
    Pencil,
    Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { BillingRecord, RecordStatus } from '@/types';

const statusVariant: Record<RecordStatus, 'warning' | 'success' | 'destructive'> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'destructive',
};

export function ReviewPage() {
    const { uploadId } = useParams<{ uploadId: string }>();
    const navigate = useNavigate();
    const { data: upload } = useUpload(uploadId || '');
    const { data: records = [], isLoading } = useRecords(uploadId || '');

    const updateRecord = useUpdateRecord();
    const approveRecord = useApproveRecord();
    const rejectRecord = useRejectRecord();
    const bulkApprove = useBulkApproveRecords();
    const bulkReject = useBulkRejectRecords();

    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [editRecord, setEditRecord] = useState<BillingRecord | null>(null);

    const selectedIds = useMemo(() => {
        return Object.keys(rowSelection)
            .filter((k) => rowSelection[k])
            .map((idx) => records[parseInt(idx)]?.id)
            .filter(Boolean);
    }, [rowSelection, records]);

    const handleApprove = async (id: string) => {
        await approveRecord.mutateAsync(id);
        toast.success('Record approved');
    };

    const handleReject = async (id: string) => {
        await rejectRecord.mutateAsync(id);
        toast.error('Record rejected');
    };

    const handleSave = async (data: Partial<BillingRecord>) => {
        if (!editRecord) return;
        await updateRecord.mutateAsync({ recordId: editRecord.id, payload: data });
        toast.success('Record updated');
    };

    const handleBulkApprove = async () => {
        if (selectedIds.length === 0) return;
        await bulkApprove.mutateAsync(selectedIds);
        setRowSelection({});
        toast.success(`${selectedIds.length} records approved`);
    };

    const handleBulkReject = async () => {
        if (selectedIds.length === 0) return;
        await bulkReject.mutateAsync(selectedIds);
        setRowSelection({});
        toast.error(`${selectedIds.length} records rejected`);
    };

    const columns: ColumnDef<BillingRecord>[] = [
        {
            id: 'select',
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'patientName',
            header: ({ column }) => (
                <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
                    Patient <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
            ),
            cell: ({ row }) => <span className="font-medium">{row.getValue('patientName')}</span>,
        },
        {
            accessorKey: 'dob',
            header: 'DOB',
            cell: ({ row }) => (
                <span className="text-muted-foreground text-xs">
                    {format(new Date(row.getValue('dob')), 'MM/dd/yyyy')}
                </span>
            ),
        },
        {
            accessorKey: 'providerId',
            header: 'Provider',
            cell: ({ row }) => <span className="font-mono text-xs">{row.getValue('providerId')}</span>,
        },
        {
            accessorKey: 'cptCode',
            header: 'CPT',
            cell: ({ row }) => <span className="font-mono">{row.getValue('cptCode')}</span>,
        },
        {
            accessorKey: 'icdCode',
            header: 'ICD',
            cell: ({ row }) => <span className="font-mono text-xs">{row.getValue('icdCode')}</span>,
        },
        {
            accessorKey: 'units',
            header: 'Units',
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.getValue('status') as RecordStatus;
                return <Badge variant={statusVariant[status]}>{status}</Badge>;
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        onClick={() => handleApprove(row.original.id)}
                        disabled={row.original.status === 'APPROVED'}
                    >
                        <CheckCircle className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleReject(row.original.id)}
                        disabled={row.original.status === 'REJECTED'}
                    >
                        <XCircle className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setEditRecord(row.original)}
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    const table = useReactTable({
        data: records,
        columns,
        state: { sorting, globalFilter, rowSelection },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        enableRowSelection: true,
        initialState: { pagination: { pageSize: 15 } },
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/uploads/${uploadId}`)}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <div>
                        <h2 className="text-2xl font-bold">Review Records</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            {upload?.fileName} · {records.length} records
                        </p>
                    </div>
                </div>
            </div>

            {/* Bulk Actions */}
            {selectedIds.length > 0 && (
                <Card className="border-primary/20 bg-primary/5">
                    <CardContent className="py-3">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">
                                {selectedIds.length} record{selectedIds.length > 1 ? 's' : ''} selected
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                                    onClick={handleBulkApprove}
                                    disabled={bulkApprove.isPending}
                                >
                                    {bulkApprove.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                    ) : (
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                    )}
                                    Approve Selected
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600 border-red-200 hover:bg-red-50"
                                    onClick={handleBulkReject}
                                    disabled={bulkReject.isPending}
                                >
                                    {bulkReject.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                    ) : (
                                        <XCircle className="h-4 w-4 mr-1" />
                                    )}
                                    Reject Selected
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Billing Records</CardTitle>
                        <div className="relative w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search records..."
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
                                            <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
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
                                                No records found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            <div className="flex items-center justify-between pt-4">
                                <p className="text-sm text-muted-foreground">
                                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ·{' '}
                                    {table.getFilteredRowModel().rows.length} total records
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

            {/* Edit Dialog */}
            <EditRecordDialog
                record={editRecord}
                open={!!editRecord}
                onClose={() => setEditRecord(null)}
                onSave={handleSave}
                onApprove={handleApprove}
                onReject={handleReject}
            />
        </div>
    );
}
