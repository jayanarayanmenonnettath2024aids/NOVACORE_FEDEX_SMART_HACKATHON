import { Case, KPI, User, AuditLog } from "../types";

export const MOCK_AUDIT_LOGS: AuditLog[] = [
    { id: 'log1', action: 'LOGIN', user: 'FedEx Admin', userId: 'u1', role: 'ADMIN', targetId: 'SYSTEM', timestamp: '2026-01-31T09:00:00Z', details: 'Successful login from IP 192.168.1.1' },
    { id: 'log2', action: 'CASE_ASSIGN', user: 'FedEx Admin', userId: 'u1', role: 'ADMIN', targetId: 'CASE-1001', timestamp: '2026-01-31T09:15:00Z', details: 'Assigned case to DCA-Alpha' },
    { id: 'log3', action: 'STATUS_UPDATE', user: 'Agent Smith', userId: 'u3', role: 'AGENT', targetId: 'CASE-1002', timestamp: '2026-01-31T10:30:00Z', details: 'Changed status to IN_PROGRESS' },
    { id: 'log4', action: 'NOTE_ADD', user: 'DCA Manager', userId: 'u2', role: 'MANAGER', targetId: 'CASE-1005', timestamp: '2026-01-31T11:00:00Z', details: 'Added review note' },
    { id: 'log5', action: 'EXPORT_DATA', user: 'FedEx Admin', userId: 'u1', role: 'ADMIN', targetId: 'REPORT-001', timestamp: '2026-01-31T11:45:00Z', details: 'Exported monthly case report' },
    { id: 'log6', action: 'SLA_OVERRIDE', user: 'FedEx Admin', userId: 'u1', role: 'ADMIN', targetId: 'CASE-1003', timestamp: '2026-01-31T12:00:00Z', details: 'Extended SLA deadline by 24h' },
    { id: 'log7', action: 'VIEW_DETAILS', user: 'Agent Smith', userId: 'u3', role: 'AGENT', targetId: 'CASE-1002', timestamp: '2026-01-31T13:20:00Z', details: 'Viewed sensitive customer details' },
    { id: 'log8', action: 'PAYMENT_LOG', user: 'System', userId: 'sys', role: 'ADMIN', targetId: 'CASE-1001', timestamp: '2026-01-31T14:00:00Z', details: 'Payment of $5000 recorded' },
];

export const MOCK_USERS: User[] = [
    { id: 'u1', name: 'FedEx Admin', email: 'admin@fedex.com', role: 'ADMIN' },
    { id: 'u2', name: 'DCA Manager', email: 'manager@dca.com', role: 'MANAGER' },
    { id: 'u3', name: 'Agent Smith', email: 'agent@dca.com', role: 'AGENT' },
];

export const MOCK_KPIS: KPI = {
    totalCases: 1250,
    completedCases: 850,
    pendingCases: 350,
    slaBreached: 50,
    recoveryRate: 68,
};

export const MOCK_CASES: Case[] = [
    {
        caseId: "CASE-1001",
        customerId: "CUST-A101",
        customerName: "John Doe",
        amount: 50000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-15T10:00:00Z",
        priorityScore: 0.78,
        recoveryProbability: 0.65,
        assignedDCA: "DCA-Alpha",
        assignedAgent: "Agent Smith",
        totalRepaid: 15000,
        activityLogs: [
            { id: 'al1', action: 'Status Change', user: 'System', timestamp: '2025-12-01T10:00:00Z', details: 'Case created and assigned to DCA-Alpha' },
            { id: 'al2', action: 'Call Logged', user: 'Agent Smith', timestamp: '2025-12-05T14:30:00Z', details: 'Customer promised to pay by end of month' },
            { id: 'al3', action: 'Note Added', user: 'Agent Smith', timestamp: '2025-12-15T09:15:00Z', details: 'Customer requested payment plan' },
        ],
        paymentHistory: [
            { id: 'ph1', amount: 5000, date: '2025-12-20T10:00:00Z', status: 'SUCCESS' },
            { id: 'ph2', amount: 10000, date: '2026-01-15T15:00:00Z', status: 'SUCCESS' },
        ],
        notes: [
            { id: 'n1', author: 'Agent Smith', content: 'Customer is cooperative but facing cash flow issues.', timestamp: '2025-12-05T14:35:00Z' }
        ]
    },
    {
        caseId: "CASE-1002",
        customerId: "CUST-A102",
        customerName: "Alice Smith",
        amount: 12000,
        status: "OPEN",
        slaDeadline: "2026-02-10T14:30:00Z",
        priorityScore: 0.45,
        recoveryProbability: 0.88,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1003",
        customerId: "CUST-B201",
        customerName: "Robert Johnson",
        amount: 75000,
        status: "SLA_BREACHED",
        slaDeadline: "2026-01-20T09:00:00Z",
        priorityScore: 0.95,
        recoveryProbability: 0.30,
        assignedDCA: "DCA-Alpha",
        assignedAgent: "Agent Smith"
    },
    {
        caseId: "CASE-1004",
        customerId: "CUST-C305",
        customerName: "Sarah Williams",
        amount: 3200,
        status: "CLOSED",
        slaDeadline: "2026-01-25T11:00:00Z",
        priorityScore: 0.20,
        recoveryProbability: 0.99,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1005",
        customerId: "CUST-D402",
        customerName: "Michael Brown",
        amount: 45000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-28T16:00:00Z",
        priorityScore: 0.60,
        recoveryProbability: 0.70,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1006",
        customerId: "CUST-E501",
        customerName: "Emily Davis",
        amount: 15500,
        status: "OPEN",
        slaDeadline: "2026-03-01T10:00:00Z",
        priorityScore: 0.55,
        recoveryProbability: 0.82,
        assignedDCA: "DCA-Alpha"
    },
    {
        caseId: "CASE-1007",
        customerId: "CUST-F603",
        customerName: "David Miller",
        amount: 28000,
        status: "SLA_BREACHED",
        slaDeadline: "2026-01-28T12:00:00Z",
        priorityScore: 0.92,
        recoveryProbability: 0.45,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1008",
        customerId: "CUST-G709",
        customerName: "Jessica Wilson",
        amount: 62000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-22T15:00:00Z",
        priorityScore: 0.75,
        recoveryProbability: 0.60,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1009",
        customerId: "CUST-H812",
        customerName: "Daniel Moore",
        amount: 9500,
        status: "CLOSED",
        slaDeadline: "2026-01-15T09:30:00Z",
        priorityScore: 0.15,
        recoveryProbability: 0.95,
        assignedDCA: "DCA-Alpha"
    },
    {
        caseId: "CASE-1010",
        customerId: "CUST-I925",
        customerName: "Emma Taylor",
        amount: 33000,
        status: "OPEN",
        slaDeadline: "2026-03-05T14:00:00Z",
        priorityScore: 0.50,
        recoveryProbability: 0.78,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1011",
        customerId: "CUST-J034",
        customerName: "Christopher Anderson",
        amount: 88000,
        status: "SLA_BREACHED",
        slaDeadline: "2026-01-10T11:00:00Z",
        priorityScore: 0.98,
        recoveryProbability: 0.25,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1012",
        customerId: "CUST-K147",
        customerName: "Olivia Thomas",
        amount: 21000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-18T13:00:00Z",
        priorityScore: 0.68,
        recoveryProbability: 0.72,
        assignedDCA: "DCA-Alpha"
    },
    {
        caseId: "CASE-1013",
        customerId: "CUST-L258",
        customerName: "James Jackson",
        amount: 4700,
        status: "OPEN",
        slaDeadline: "2026-03-10T16:00:00Z",
        priorityScore: 0.35,
        recoveryProbability: 0.90,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1014",
        customerId: "CUST-M369",
        customerName: "Sophia White",
        amount: 54000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-25T10:30:00Z",
        priorityScore: 0.72,
        recoveryProbability: 0.68,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1015",
        customerId: "CUST-N470",
        customerName: "William Harris",
        amount: 110000,
        status: "SLA_BREACHED",
        slaDeadline: "2026-01-30T15:00:00Z",
        priorityScore: 0.99,
        recoveryProbability: 0.15,
        assignedDCA: "DCA-Alpha"
    },
    {
        caseId: "CASE-1016",
        customerId: "CUST-O581",
        customerName: "Ava Martin",
        amount: 18000,
        status: "OPEN",
        slaDeadline: "2026-03-15T09:00:00Z",
        priorityScore: 0.40,
        recoveryProbability: 0.85,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1017",
        customerId: "CUST-P692",
        customerName: "Benjamin Thompson",
        amount: 67000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-20T14:00:00Z",
        priorityScore: 0.80,
        recoveryProbability: 0.58,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1018",
        customerId: "CUST-Q703",
        customerName: "Isabella Garcia",
        amount: 2900,
        status: "CLOSED",
        slaDeadline: "2026-01-05T10:00:00Z",
        priorityScore: 0.10,
        recoveryProbability: 0.98,
        assignedDCA: "DCA-Alpha"
    },
    {
        caseId: "CASE-1019",
        customerId: "CUST-R814",
        customerName: "Lucas Martinez",
        amount: 42000,
        status: "OPEN",
        slaDeadline: "2026-03-08T11:30:00Z",
        priorityScore: 0.58,
        recoveryProbability: 0.75,
        assignedDCA: "DCA-Gamma"
    },
    {
        caseId: "CASE-1020",
        customerId: "CUST-S925",
        customerName: "Mia Robinson",
        amount: 78000,
        status: "SLA_BREACHED",
        slaDeadline: "2026-01-22T13:45:00Z",
        priorityScore: 0.94,
        recoveryProbability: 0.35,
        assignedDCA: "DCA-Beta"
    },
    {
        caseId: "CASE-1021",
        customerId: "CUST-998",
        customerName: "Masked / Full",
        amount: 65000,
        status: "IN_PROGRESS",
        slaDeadline: "2026-02-20T00:00:00Z",
        priorityScore: 0.81,
        assignedDCA: "DCA-12",
        recoveryProbability: 0.60
    }
];
