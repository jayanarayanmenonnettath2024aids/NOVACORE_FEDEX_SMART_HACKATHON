import api from '../lib/api';

export const adminService = {
    getKPIs: async () => {
        const response = await api.get('/admin/kpis');
        return response.data;
    },

    getAnalytics: async () => {
        const response = await api.get('/admin/analytics');
        return response.data;
    },

    // DCA Management
    getAllDCAs: async () => {
        const response = await api.get('/admin/dca');
        return response.data;
    },

    createDCA: async (data: any) => {
        const response = await api.post('/admin/dca', data);
        return response.data;
    },

    getDCADetails: async (id: string) => {
        const response = await api.get(`/admin/dca/${id}`);
        return response.data;
    },

    updateDCAStatus: async (id: string, status: 'ACTIVE' | 'INACTIVE') => {
        const response = await api.put(`/admin/dca/${id}/status`, { status });
        return response.data;
    },

    assignCasesToDCA: async (caseIds: string[], dcaCode: string) => {
        const response = await api.put('/admin/cases/assign', { caseIds, dcaCode });
        return response.data;
    },

    // Manager Management
    getDCAManagers: async (dcaId: string) => {
        const response = await api.get(`/admin/dca/${dcaId}/managers`);
        return response.data;
    },

    createDCAManager: async (dcaId: string, userData: any) => {
        const response = await api.post(`/admin/dca/${dcaId}/managers`, userData);
        return response.data;
    },

    updateManagerStatus: async (userId: string, status: string) => {
        const response = await api.put(`/admin/managers/${userId}/status`, { status });
        return response.data;
    },

    // Financials
    getPendingFinancials: async () => {
        const response = await api.get('/cases/financials/pending');
        return response.data;
    },

    verifyPayment: async (caseId: string, paymentId: string, verdict: 'APPROVE' | 'REJECT', rejectionReason?: string) => {
        const response = await api.post(`/cases/${caseId}/payment/${paymentId}/verify`, { verdict, rejectionReason });
        return response.data;
    },

    adjudicateSettlement: async (caseId: string, action: 'APPROVE' | 'REJECT', remarks?: string) => {
        const response = await api.post(`/cases/${caseId}/settlement/adjudicate`, { action, remarks });
        return response.data;
    },

    // Reconciliation
    generateReconciliationReport: async (dcaCode: string, month: number, year: number) => {
        const response = await api.post('/reconciliation/generate', { dcaCode, month, year });
        return response.data;
    },

    getReconciliationReport: async (reportId: string) => {
        const response = await api.get(`/reconciliation/${reportId}`);
        return response.data;
    }
};
