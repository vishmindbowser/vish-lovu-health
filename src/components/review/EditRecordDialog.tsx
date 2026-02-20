import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, CheckCircle, XCircle } from 'lucide-react';
import type { BillingRecord } from '@/types';

interface EditRecordDialogProps {
    record: BillingRecord | null;
    open: boolean;
    onClose: () => void;
    onSave: (data: Partial<BillingRecord>) => Promise<void>;
    onApprove: (id: string) => Promise<void>;
    onReject: (id: string) => Promise<void>;
}

export function EditRecordDialog({
    record,
    open,
    onClose,
    onSave,
    onApprove,
    onReject,
}: EditRecordDialogProps) {
    const [saving, setSaving] = useState(false);
    const [approving, setApproving] = useState(false);
    const [rejecting, setRejecting] = useState(false);

    const { register, handleSubmit, reset } = useForm<Partial<BillingRecord>>({
        values: record
            ? {
                patientName: record.patientName,
                dob: record.dob,
                providerId: record.providerId,
                cptCode: record.cptCode,
                icdCode: record.icdCode,
                units: record.units,
                dateOfService: record.dateOfService,
            }
            : undefined,
    });

    const handleSave = async (data: Partial<BillingRecord>) => {
        setSaving(true);
        await onSave(data);
        setSaving(false);
        onClose();
    };

    const handleApprove = async () => {
        if (!record) return;
        setApproving(true);
        await onApprove(record.id);
        setApproving(false);
        onClose();
    };

    const handleReject = async () => {
        if (!record) return;
        setRejecting(true);
        await onReject(record.id);
        setRejecting(false);
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Edit Record</DialogTitle>
                    <DialogDescription>
                        {record?.id} — Update billing record details
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="patientName">Patient Name</Label>
                            <Input id="patientName" {...register('patientName')} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob">Date of Birth</Label>
                            <Input id="dob" type="date" {...register('dob')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="providerId">Provider ID</Label>
                            <Input id="providerId" {...register('providerId')} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cptCode">CPT Code</Label>
                            <Input id="cptCode" {...register('cptCode')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="icdCode">ICD Code</Label>
                            <Input id="icdCode" {...register('icdCode')} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="units">Units</Label>
                            <Input id="units" type="number" min="1" {...register('units', { valueAsNumber: true })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="dateOfService">Date of Service</Label>
                        <Input id="dateOfService" type="date" {...register('dateOfService')} />
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <div className="flex gap-2 mr-auto">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleApprove}
                                disabled={approving || record?.status === 'APPROVED'}
                                className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                            >
                                {approving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                                Approve
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleReject}
                                disabled={rejecting || record?.status === 'REJECTED'}
                                className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                                {rejecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4 mr-1" />}
                                Reject
                            </Button>
                        </div>
                        <Button type="submit" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
