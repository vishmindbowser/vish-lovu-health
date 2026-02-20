import { useNavigate } from 'react-router-dom';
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
import { useUploads } from '@/hooks/useApi';
import {
    Upload,
    FileCheck,
    Clock,
    XCircle,
    ArrowRight,
    Plus,
} from 'lucide-react';
import { format } from 'date-fns';
import type { UploadStatus } from '@/types';

const statusVariant: Record<UploadStatus, 'info' | 'warning' | 'success' | 'default'> = {
    UPLOADED: 'info',
    VALIDATED: 'warning',
    READY_FOR_REVIEW: 'warning',
    SUBMITTED: 'success',
};

export function DashboardPage() {
    const navigate = useNavigate();
    const { data: uploads, isLoading } = useUploads();

    const totalUploads = uploads?.length || 0;
    const pendingReview = uploads?.filter((u) => u.status === 'READY_FOR_REVIEW').length || 0;
    const totalApproved = uploads?.reduce((sum, u) => sum + u.approvedCount, 0) || 0;
    const totalRejected = uploads?.reduce((sum, u) => sum + u.rejectedCount, 0) || 0;

    const stats = [
        { title: 'Total Uploads', value: totalUploads, icon: Upload, color: 'text-blue-600 bg-blue-100' },
        { title: 'Pending Review', value: pendingReview, icon: Clock, color: 'text-amber-600 bg-amber-100' },
        { title: 'Approved', value: totalApproved, icon: FileCheck, color: 'text-emerald-600 bg-emerald-100' },
        { title: 'Rejected', value: totalRejected, icon: XCircle, color: 'text-red-600 bg-red-100' },
    ];

    const recentUploads = uploads?.slice(0, 5) || [];

    return (
        <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                                    {isLoading ? (
                                        <Skeleton className="h-8 w-16 mt-1" />
                                    ) : (
                                        <p className="text-3xl font-bold mt-1">{stat.value}</p>
                                    )}
                                </div>
                                <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${stat.color}`}>
                                    <stat.icon className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Uploads */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">Recent Uploads</CardTitle>
                    <Button size="sm" onClick={() => navigate('/uploads/new')}>
                        <Plus className="h-4 w-4 mr-1" />
                        New Upload
                    </Button>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <Skeleton key={i} className="h-12 w-full" />
                            ))}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Upload ID</TableHead>
                                    <TableHead>File Name</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Records</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentUploads.map((upload) => (
                                    <TableRow key={upload.id}>
                                        <TableCell className="font-mono text-xs">{upload.id}</TableCell>
                                        <TableCell className="font-medium">{upload.fileName}</TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {format(new Date(upload.uploadedAt), 'MMM d, yyyy')}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant[upload.status]}>{upload.status.replace(/_/g, ' ')}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">{upload.totalRecords}</TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => navigate(`/uploads/${upload.id}`)}
                                            >
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
