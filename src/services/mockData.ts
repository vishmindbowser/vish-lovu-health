import { Upload, BillingRecord, AuditLog } from '@/types';

// ─── Helper ───
const randomId = () => Math.random().toString(36).substring(2, 10).toUpperCase();

// ─── Patient Names ───
const patientNames = [
    'Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'James Williams',
    'Maria Garcia', 'Robert Davis', 'Jennifer Martinez', 'David Anderson',
    'Lisa Thompson', 'William Taylor', 'Patricia Moore', 'Richard Jackson',
    'Linda White', 'Thomas Harris', 'Barbara Martin', 'Christopher Lee',
    'Susan Clark', 'Daniel Lewis', 'Margaret Walker', 'Matthew Robinson',
    'Dorothy Hall', 'Andrew Young', 'Nancy Allen', 'Joseph King',
    'Betty Wright', 'Steven Lopez', 'Sandra Hill', 'Paul Scott',
    'Ashley Green', 'Kenneth Adams', 'Donna Baker', 'George Nelson',
];

// ─── CPT Codes ───
const cptCodes = [
    '99213', '99214', '99215', '99203', '99204',
    '99232', '99233', '99291', '99282', '99283',
    '90834', '90837', '90847', '96372', '97110',
    '97140', '99385', '99386', '99395', '99396',
];

// ─── ICD-10 Codes ───
const icdCodes = [
    'E11.9', 'I10', 'J06.9', 'M54.5', 'F32.1',
    'E78.5', 'J44.1', 'K21.0', 'N39.0', 'R10.9',
    'Z00.00', 'Z23', 'F41.1', 'G43.909', 'J18.9',
    'E03.9', 'I25.10', 'M79.3', 'R51.9', 'L30.9',
];

// ─── Provider IDs ───
const providerIds = [
    'PRV-1001', 'PRV-1002', 'PRV-1003', 'PRV-1004', 'PRV-1005',
    'PRV-1006', 'PRV-1007', 'PRV-1008', 'PRV-1009', 'PRV-1010',
];

// ─── Users ───
const users = [
    'admin@lovuhealth.com', 'billing@lovuhealth.com',
    'reviewer@lovuhealth.com', 'manager@lovuhealth.com',
];

// ─── Date Helpers ───
function randomDate(daysBack: number): string {
    const d = new Date();
    d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
    return d.toISOString();
}

function randomDob(): string {
    const year = 1950 + Math.floor(Math.random() * 55);
    const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Generate Uploads ───
export const mockUploads: Upload[] = [
    {
        id: 'UPL-001',
        fileName: 'athena_claims_jan_2026.csv',
        uploadedAt: '2026-01-15T09:30:00Z',
        status: 'SUBMITTED',
        totalRecords: 45,
        approvedCount: 42,
        rejectedCount: 3,
    },
    {
        id: 'UPL-002',
        fileName: 'athena_claims_feb_2026.csv',
        uploadedAt: '2026-02-01T14:00:00Z',
        status: 'READY_FOR_REVIEW',
        totalRecords: 38,
        approvedCount: 12,
        rejectedCount: 2,
    },
    {
        id: 'UPL-003',
        fileName: 'provider_billing_q1.csv',
        uploadedAt: '2026-02-10T08:15:00Z',
        status: 'VALIDATED',
        totalRecords: 52,
        approvedCount: 0,
        rejectedCount: 0,
    },
    {
        id: 'UPL-004',
        fileName: 'athena_corrections_feb.csv',
        uploadedAt: '2026-02-14T11:45:00Z',
        status: 'UPLOADED',
        totalRecords: 18,
        approvedCount: 0,
        rejectedCount: 0,
    },
    {
        id: 'UPL-005',
        fileName: 'monthly_claims_dec_2025.csv',
        uploadedAt: '2025-12-20T16:30:00Z',
        status: 'SUBMITTED',
        totalRecords: 67,
        approvedCount: 64,
        rejectedCount: 3,
    },
    {
        id: 'UPL-006',
        fileName: 'specialty_billing_q4.csv',
        uploadedAt: '2025-12-05T10:00:00Z',
        status: 'SUBMITTED',
        totalRecords: 29,
        approvedCount: 28,
        rejectedCount: 1,
    },
    {
        id: 'UPL-007',
        fileName: 'athena_claims_nov_2025.csv',
        uploadedAt: '2025-11-28T13:20:00Z',
        status: 'READY_FOR_REVIEW',
        totalRecords: 41,
        approvedCount: 20,
        rejectedCount: 5,
    },
    {
        id: 'UPL-008',
        fileName: 'urgent_care_billing.csv',
        uploadedAt: '2026-02-18T07:00:00Z',
        status: 'UPLOADED',
        totalRecords: 15,
        approvedCount: 0,
        rejectedCount: 0,
    },
];

// ─── Generate Records for Each Upload ───
function generateRecords(upload: Upload): BillingRecord[] {
    const records: BillingRecord[] = [];
    for (let i = 0; i < upload.totalRecords; i++) {
        const statuses: Array<'PENDING' | 'APPROVED' | 'REJECTED'> = ['PENDING', 'APPROVED', 'REJECTED'];
        let status: 'PENDING' | 'APPROVED' | 'REJECTED';

        if (i < upload.approvedCount) {
            status = 'APPROVED';
        } else if (i < upload.approvedCount + upload.rejectedCount) {
            status = 'REJECTED';
        } else {
            status = upload.status === 'SUBMITTED' ? pick(statuses) : 'PENDING';
        }

        records.push({
            id: `REC-${upload.id.split('-')[1]}-${String(i + 1).padStart(3, '0')}`,
            uploadId: upload.id,
            patientName: pick(patientNames),
            dob: randomDob(),
            providerId: pick(providerIds),
            cptCode: pick(cptCodes),
            icdCode: pick(icdCodes),
            units: 1 + Math.floor(Math.random() * 4),
            dateOfService: randomDate(90),
            status,
        });
    }
    return records;
}

export const mockRecords: BillingRecord[] = mockUploads.flatMap(generateRecords);

// ─── Generate Audit Logs ───
const auditActions = [
    'RECORD_APPROVED', 'RECORD_REJECTED', 'RECORD_UPDATED',
    'UPLOAD_CREATED', 'UPLOAD_VALIDATED', 'BULK_APPROVE',
];

export const mockAuditLogs: AuditLog[] = Array.from({ length: 50 }, (_, i) => {
    const record = pick(mockRecords);
    return {
        id: `AUD-${String(i + 1).padStart(4, '0')}`,
        timestamp: randomDate(30),
        user: pick(users),
        action: pick(auditActions),
        recordId: record.id,
        uploadId: record.uploadId,
    };
}).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
