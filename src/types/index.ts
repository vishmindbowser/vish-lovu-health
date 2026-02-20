// ─── Upload Status ───
export type UploadStatus = 'UPLOADED' | 'VALIDATED' | 'READY_FOR_REVIEW' | 'SUBMITTED';

// ─── Record Status ───
export type RecordStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

// ─── Upload ───
export interface Upload {
    id: string;
    fileName: string;
    uploadedAt: string;
    status: UploadStatus;
    totalRecords: number;
    approvedCount: number;
    rejectedCount: number;
}

// ─── Billing Record ───
export interface BillingRecord {
    id: string;
    uploadId: string;
    patientName: string;
    dob: string;
    providerId: string;
    cptCode: string;
    icdCode: string;
    units: number;
    dateOfService: string;
    status: RecordStatus;
}

// ─── Audit Log ───
export interface AuditLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    recordId: string;
    uploadId: string;
}

// ─── API Response Types ───
export interface UpdateRecordPayload {
    patientName?: string;
    dob?: string;
    providerId?: string;
    cptCode?: string;
    icdCode?: string;
    units?: number;
    dateOfService?: string;
    status?: RecordStatus;
}
