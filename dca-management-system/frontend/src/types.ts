export type UserRole = 'ADMIN' | 'MANAGER' | 'DCA_MANAGER' | 'AGENT' | 'DCA_AGENT';

export interface User {
    id: string;
    _id?: string; // MongoDB ID
    name: string;
    email: string;
    role: UserRole;
    avatar?: string;
    dcaId?: string;
    status?: string;
}

export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'SLA_BREACHED';

export interface Case {
    caseId: string;
    customerId: string;
    customerName: string;
    amount: number;
    status: CaseStatus;
    slaDeadline: string; // ISO date string
    priorityScore: number; // 0-1
    riskScore?: number; // 0-100
    aiSuggestedPriority?: 'HIGH' | 'MEDIUM' | 'LOW';
    assignedDCA?: string;
    // Optional/Future fields
    recoveryProbability?: number;
    assignedAgent?: string;
    assignedAgentId?: string;
    lastActivity?: string;

    // Detail view data
    activityLogs?: ActivityLog[];
    paymentHistory?: PaymentHistory[];
    notes?: Note[];
    totalRepaid?: number;
    settlement?: {
        status: 'REQUESTED' | 'APPROVED' | 'REJECTED';
        amount: number;
        requestedBy?: string;
        reviewedBy?: string;
        remarks?: string;
    };
    nonPaymentRequest?: {
        status: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
        reason: 'HARDSHIP' | 'DISPUTE' | 'DECEASED' | 'BANKRUPTCY' | 'REFUSAL' | 'OTHER';
        description: string;
        requestedBy?: string;
        requestedAt?: string;
        adminDecision?: 'EXTEND_SLA' | 'HOLD' | 'CLOSE_UNRECOVERABLE' | 'REJECT';
        adminComments?: string;
        reviewedBy?: string;
        reviewedAt?: string;
    };
}

export interface ActivityLog {
    id?: string;
    _id?: string;
    action: string;
    user: string;
    timestamp: string;
    details: string;
}

export interface PaymentHistory {
    id: string;
    amount: number;
    date: string;
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
}

export interface Note {
    id: string;
    author: string;
    content: string;
    timestamp: string;
}

export interface KPI {
    totalCases: number;
    completedCases: number;
    pendingCases: number;
    slaBreached: number;
    recoveryRate: number;
}

export interface AuditLog {
    id: string;
    action: string;
    user: string;
    userId: string;
    role: UserRole;
    targetId: string; // Case ID or Customer ID
    timestamp: string;
    details: string;
}

export interface DCA {
    _id: string;
    name: string;
    code: string;
    status: 'ACTIVE' | 'INACTIVE';
    contactEmail?: string;
    performanceScore: number;
    totalCasesAssigned: number;
    supportedRegions: string[];
    createdAt?: string;
}
