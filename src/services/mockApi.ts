import { Upload, BillingRecord, AuditLog, UpdateRecordPayload } from '@/types';
import { mockUploads, mockRecords, mockAuditLogs } from './mockData';

// ─── In-Memory State (simulates database) ───
let uploads = [...mockUploads];
let records = [...mockRecords];
let auditLogs = [...mockAuditLogs];

// ─── Helpers ───
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

function addAuditLog(action: string, recordId: string, uploadId: string) {
    const log: AuditLog = {
        id: `AUD-${String(auditLogs.length + 1).padStart(4, '0')}`,
        timestamp: new Date().toISOString(),
        user: 'admin@lovuhealth.com',
        action,
        recordId,
        uploadId,
    };
    auditLogs = [log, ...auditLogs];
}

function recalcUploadCounts(uploadId: string) {
    const uploadRecords = records.filter((r) => r.uploadId === uploadId);
    const upload = uploads.find((u) => u.id === uploadId);
    if (upload) {
        upload.approvedCount = uploadRecords.filter((r) => r.status === 'APPROVED').length;
        upload.rejectedCount = uploadRecords.filter((r) => r.status === 'REJECTED').length;
        upload.totalRecords = uploadRecords.length;
    }
}

// ─── Uploads ───
export async function getUploads(): Promise<Upload[]> {
    await delay();
    return [...uploads];
}

export async function getUpload(id: string): Promise<Upload | undefined> {
    await delay();
    return uploads.find((u) => u.id === id);
}

export async function createUpload(
    fileName: string,
    parsedRecords: Partial<BillingRecord>[]
): Promise<Upload> {
    await delay(500);

    const uploadId = `UPL-${String(uploads.length + 1).padStart(3, '0')}`;
    const newUpload: Upload = {
        id: uploadId,
        fileName,
        uploadedAt: new Date().toISOString(),
        status: 'UPLOADED',
        totalRecords: parsedRecords.length,
        approvedCount: 0,
        rejectedCount: 0,
    };
    uploads = [newUpload, ...uploads];

    const newRecords: BillingRecord[] = parsedRecords.map((r, i) => ({
        id: `REC-${uploadId.split('-')[1]}-${String(i + 1).padStart(3, '0')}`,
        uploadId,
        patientName: r.patientName || 'Unknown Patient',
        dob: r.dob || '1990-01-01',
        providerId: r.providerId || 'PRV-0000',
        cptCode: r.cptCode || '99213',
        icdCode: r.icdCode || 'Z00.00',
        units: r.units || 1,
        dateOfService: r.dateOfService || new Date().toISOString().split('T')[0],
        status: 'PENDING' as const,
    }));
    records = [...newRecords, ...records];

    addAuditLog('UPLOAD_CREATED', '', uploadId);
    return newUpload;
}

// ─── Records ───
export async function getRecords(uploadId: string): Promise<BillingRecord[]> {
    await delay();
    return records.filter((r) => r.uploadId === uploadId);
}

export async function updateRecord(
    recordId: string,
    payload: UpdateRecordPayload
): Promise<BillingRecord> {
    await delay();
    const idx = records.findIndex((r) => r.id === recordId);
    if (idx === -1) throw new Error('Record not found');

    records[idx] = { ...records[idx], ...payload };
    addAuditLog('RECORD_UPDATED', recordId, records[idx].uploadId);
    recalcUploadCounts(records[idx].uploadId);
    return records[idx];
}

export async function approveRecord(recordId: string): Promise<BillingRecord> {
    await delay();
    const idx = records.findIndex((r) => r.id === recordId);
    if (idx === -1) throw new Error('Record not found');

    records[idx] = { ...records[idx], status: 'APPROVED' };
    addAuditLog('RECORD_APPROVED', recordId, records[idx].uploadId);
    recalcUploadCounts(records[idx].uploadId);
    return records[idx];
}

export async function rejectRecord(recordId: string): Promise<BillingRecord> {
    await delay();
    const idx = records.findIndex((r) => r.id === recordId);
    if (idx === -1) throw new Error('Record not found');

    records[idx] = { ...records[idx], status: 'REJECTED' };
    addAuditLog('RECORD_REJECTED', recordId, records[idx].uploadId);
    recalcUploadCounts(records[idx].uploadId);
    return records[idx];
}

export async function bulkApproveRecords(recordIds: string[]): Promise<void> {
    await delay(500);
    for (const id of recordIds) {
        const idx = records.findIndex((r) => r.id === id);
        if (idx !== -1) {
            records[idx] = { ...records[idx], status: 'APPROVED' };
            recalcUploadCounts(records[idx].uploadId);
        }
    }
    addAuditLog('BULK_APPROVE', recordIds.join(','), records.find(r => recordIds.includes(r.id))?.uploadId || '');
}

export async function bulkRejectRecords(recordIds: string[]): Promise<void> {
    await delay(500);
    for (const id of recordIds) {
        const idx = records.findIndex((r) => r.id === id);
        if (idx !== -1) {
            records[idx] = { ...records[idx], status: 'REJECTED' };
            recalcUploadCounts(records[idx].uploadId);
        }
    }
    addAuditLog('BULK_REJECT', recordIds.join(','), records.find(r => recordIds.includes(r.id))?.uploadId || '');
}

// ─── Audit Logs ───
export async function getAuditLogs(): Promise<AuditLog[]> {
    await delay();
    return [...auditLogs];
}
