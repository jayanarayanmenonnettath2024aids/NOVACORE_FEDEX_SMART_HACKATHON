import { useState, useEffect } from 'react';
import api from '../../../lib/api';
import { Case } from '../../../types';
import { CheckCircle, XCircle, Clock, AlertTriangle, Shield, User, DollarSign } from 'lucide-react';

export default function NonPaymentQueue() {
    const [requests, setRequests] = useState<Case[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await api.get('/cases?status=NOT_ABLE_TO_PAY');
            // Or specifically pending requests? 
            // The prompt says "Non-Payment Review Queue". 
            // The status update earlier set cases to 'NOT_ABLE_TO_PAY' or 'CUSTOMER_DECLINED'.
            // Let's filter client side or backend query for `nonPaymentRequest.status = 'PENDING'`.
            // Our backend `getCases` allows query by status. 
            // To be precise, let's fetch all and filter or add a specific endpoint. 
            // `getPendingFinancials` in admin.controller does not cover non-payment yet. 
            // Let's use getCases for now with client filtering or specific status query if supported.
            // Actually, querying cases where `nonPaymentRequest.status` is PENDING is best.
            // Backend `getCases` supports `req.query.status` but not nested fields directly unless I update it.
            // Let's try fetching by status='NOT_ABLE_TO_PAY' first as that's what we set.
            // Also 'CUSTOMER_DECLINED'.

            const res1 = await api.get('/cases?status=NOT_ABLE_TO_PAY');
            const res2 = await api.get('/cases?status=CUSTOMER_DECLINED');

            const allCases = [...res1.data, ...res2.data];
            // Filter strictly for pending requests to avoid showing already decided ones
            const pending = allCases.filter((c: Case) => c.nonPaymentRequest?.status === 'PENDING');

            setRequests(pending);
        } catch (error) {
            console.error("Failed to fetch non-payment requests", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDecision = async (caseId: string, decision: 'EXTEND_SLA' | 'HOLD' | 'CLOSE_UNRECOVERABLE' | 'REJECT') => {
        if (!confirm(`Are you sure you want to ${decision.replace('_', ' ')}?`)) return;

        setProcessingId(caseId);
        try {
            let comments = '';
            if (decision === 'REJECT') {
                comments = prompt("Rejection Reason:") || 'Rejected by Admin';
            }

            await api.post(`/admin/cases/${caseId}/non-payment/review`, {
                decision,
                comments
            });

            // Remove from list
            setRequests(prev => prev.filter(c => c.caseId !== caseId));
        } catch (error) {
            console.error("Review failed", error);
            alert("Failed to process review");
        } finally {
            setProcessingId(null);
        }
    };

    if (isLoading) return <div className="p-8 text-center text-slate-500">Loading requests...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Non-Payment / Hardship Review</h1>
                    <p className="text-slate-500">Adjudicate cases marked as unrecoverable or hardship.</p>
                </div>
                <div className="bg-rose-50 text-rose-700 px-4 py-2 rounded-lg font-medium">
                    {requests.length} Pending Requests
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                    <CheckCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">No pending non-payment requests.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {requests.map((kase) => (
                        <div key={kase.caseId} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        {kase.customerName}
                                        <span className="text-sm font-normal text-slate-500">({kase.caseId})</span>
                                    </h3>
                                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> Due: ${kase.amount.toLocaleString()}</span>
                                        <span className="flex items-center gap-1"><User className="w-3 h-3" /> Agent: {kase.assignedAgent || 'Unassigned'}</span>
                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Requested: {kase.nonPaymentRequest?.requestedAt ? new Date(kase.nonPaymentRequest.requestedAt).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                </div>
                                <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                                    {kase.nonPaymentRequest?.reason?.replace('_', ' ') || 'HARDSHIP'}
                                </span>
                                {/* DEBUG INFO */}
                                <span className="text-xs text-slate-400">
                                    Status: {kase.nonPaymentRequest?.status || 'N/A'} / Case: {kase.status}
                                </span>

                            </div>

                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-6">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Agent Justification</h4>
                                <p className="text-slate-700 leading-relaxed italic">
                                    "{kase.nonPaymentRequest?.description}"
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => handleDecision(kase.caseId, 'EXTEND_SLA')}
                                    disabled={!!processingId}
                                    className="flex-1 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 flex items-center justify-center gap-2"
                                >
                                    <Clock className="w-4 h-4" /> Extend SLA (7 Days)
                                </button>
                                <button
                                    onClick={() => handleDecision(kase.caseId, 'HOLD')}
                                    disabled={!!processingId}
                                    className="flex-1 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-lg font-medium hover:bg-amber-100 flex items-center justify-center gap-2"
                                >
                                    <Clock className="w-4 h-4" /> Hold Case (Pause SLA)
                                </button>
                                <button
                                    onClick={() => handleDecision(kase.caseId, 'CLOSE_UNRECOVERABLE')}
                                    disabled={!!processingId}
                                    className="flex-1 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg font-medium hover:bg-red-100 flex items-center justify-center gap-2"
                                >
                                    <XCircle className="w-4 h-4" /> Close Unrecoverable
                                </button>
                                <div className="w-px bg-slate-200 mx-2"></div>
                                <button
                                    onClick={() => handleDecision(kase.caseId, 'REJECT')}
                                    disabled={!!processingId}
                                    className="px-6 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-900"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
