import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useUpload, useRecords } from '@/hooks/useApi';
import { ArrowLeft, FileText, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import type { UploadStatus, RecordStatus } from '@/types';

const uploadStatusVariant: Record<UploadStatus, 'info' | 'warning' | 'success' | 'default'> = {
    UPLOADED: 'info',
    VALIDATED: 'warning',
    READY_FOR_REVIEW: 'warning',
    SUBMITTED: 'success',
};

const recordStatusVariant: Record<RecordStatus, 'warning' | 'success' | 'destructive'> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'destructive',
};

export function UploadDetailPage() {
    const { uploadId } = useParams<{ uploadId: string }>();
    const navigate = useNavigate();
    const { data: upload, isLoading: uploadLoading } = useUpload(uploadId || '');
    const { data: records = [], isLoading: recordsLoading } = useRecords(uploadId || '');

    if (uploadLoading || recordsLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    if (!upload) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">Upload not found</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate('/uploads')}>
                    Back to Uploads
                </Button>
            </div>
        );
    }

    const pendingCount = records.filter((r) => r.status === 'PENDING').length;

    return (
        <div className="space-y-6">
            {/* Back Button */}
            <Button variant="ghost" size="sm" onClick={() => navigate('/uploads')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Uploads
            </Button>

            {/* Upload Summary */}
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg">{upload.fileName}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-0.5">
                                Uploaded on {format(new Date(upload.uploadedAt), 'MMM d, yyyy h:mm a')}
                            </p>
                        </div>
                    </div>
                    <Badge variant={uploadStatusVariant[upload.status]}>
                        {upload.status.replace(/_/g, ' ')}
                    </Badge>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Total Records</p>
                                <p className="text-lg font-semibold">{upload.totalRecords}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-amber-500" />
                            <div>
                                <p className="text-xs text-muted-foreground">Pending</p>
                                <p className="text-lg font-semibold">{pendingCount}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                            <div>
                                <p className="text-xs text-muted-foreground">Approved</p>
                                <p className="text-lg font-semibold text-emerald-600">{upload.approvedCount}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-red-500" />
                            <div>
                                <p className="text-xs text-muted-foreground">Rejected</p>
                                <p className="text-lg font-semibold text-red-600">{upload.rejectedCount}</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex gap-3">
                        <Button onClick={() => navigate(`/uploads/${uploadId}/review`)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Review Records
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Records Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Records ({records.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Record ID</TableHead>
                                <TableHead>Patient Name</TableHead>
                                <TableHead>Provider</TableHead>
                                <TableHead>CPT</TableHead>
                                <TableHead>Units</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {records.slice(0, 20).map((record) => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-mono text-xs">{record.id}</TableCell>
                                    <TableCell className="font-medium">{record.patientName}</TableCell>
                                    <TableCell className="text-muted-foreground">{record.providerId}</TableCell>
                                    <TableCell className="font-mono">{record.cptCode}</TableCell>
                                    <TableCell>{record.units}</TableCell>
                                    <TableCell>
                                        <Badge variant={recordStatusVariant[record.status]}>{record.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => navigate(`/uploads/${uploadId}/review`)}
                                        >
                                            Review
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {records.length > 20 && (
                        <p className="text-sm text-muted-foreground text-center mt-4">
                            Showing 20 of {records.length} records.{' '}
                            <Button
                                variant="link"
                                size="sm"
                                className="px-0"
                                onClick={() => navigate(`/uploads/${uploadId}/review`)}
                            >
                                View all in Review
                            </Button>
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
