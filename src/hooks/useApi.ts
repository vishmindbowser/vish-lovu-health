import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/mockApi';
import type { BillingRecord, UpdateRecordPayload } from '@/types';

export function useUploads() {
    return useQuery({
        queryKey: ['uploads'],
        queryFn: api.getUploads,
    });
}

export function useUpload(id: string) {
    return useQuery({
        queryKey: ['upload', id],
        queryFn: () => api.getUpload(id),
        enabled: !!id,
    });
}

export function useCreateUpload() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ fileName, records }: { fileName: string; records: Partial<BillingRecord>[] }) =>
            api.createUpload(fileName, records),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
        },
    });
}

export function useRecords(uploadId: string) {
    return useQuery({
        queryKey: ['records', uploadId],
        queryFn: () => api.getRecords(uploadId),
        enabled: !!uploadId,
    });
}

export function useUpdateRecord() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ recordId, payload }: { recordId: string; payload: UpdateRecordPayload }) =>
            api.updateRecord(recordId, payload),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['records', data.uploadId] });
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
        },
    });
}

export function useApproveRecord() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (recordId: string) => api.approveRecord(recordId),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['records', data.uploadId] });
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
        },
    });
}

export function useRejectRecord() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (recordId: string) => api.rejectRecord(recordId),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['records', data.uploadId] });
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
        },
    });
}

export function useBulkApproveRecords() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (recordIds: string[]) => api.bulkApproveRecords(recordIds),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['records'] });
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
        },
    });
}

export function useBulkRejectRecords() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (recordIds: string[]) => api.bulkRejectRecords(recordIds),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['records'] });
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
        },
    });
}

export function useAuditLogs() {
    return useQuery({
        queryKey: ['auditLogs'],
        queryFn: api.getAuditLogs,
    });
}
