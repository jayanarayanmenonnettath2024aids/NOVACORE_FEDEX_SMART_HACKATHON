import { useEffect, useState } from 'react';
import { adminService } from '../../../services/adminService';
import RippleLoader from '../../../components/ui/RippleLoader';
import { Check, X, MessageSquare } from 'lucide-react';

export default function SettlementRequests() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);

    const fetchQueue = async () => {
        try {
            const data = await adminService.getPendingFinancials();
            setRequests(data.settlements);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQueue();
    }, []);

    const handleAdjudicate = async (caseId: string, action: 'APPROVE' | 'REJECT') => {
        setProcessing(caseId);
        try {
            const remarks = action === 'REJECT' ? prompt('Reason for rejection?') : null;
            if (action === 'REJECT' && !remarks) {
                setProcessing(null);
                return;
            }

            await adminService.adjudicateSettlement(caseId, action, remarks || undefined);
            setRequests(prev => prev.filter(r => r.caseId !== caseId));
        } catch (error) {
            alert('Failed to process settlement');
        } finally {
            setProcessing(null);
        }
    };

    if (loading) return <div className="p-12 flex justify-center"><RippleLoader size={150} logoColor="#4f46e5" /></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Settlement Adjudication</h1>

            <div className="grid gap-4">
                {requests.length > 0 ? (
                    requests.map((r) => (
                        <div key={r.caseId} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-slate-900">{r.caseId}</span>
                                    <span className="text-slate-400">|</span>
                                    <span className="text-slate-600">{r.customerName}</span>
                                </div>
                                <div className="text-sm text-slate-500 mb-2">Requested: {new Date(r.settlement.requestedAt).toLocaleDateString()}</div>
                                <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700 italic border border-slate-100 max-w-xl">
                                    <MessageSquare className="w-3 h-3 inline mr-2 text-slate-400" />
                                    "{r.settlement.remarks}"
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                                <div className="text-sm text-slate-500">Original Debt</div>
                                <div className="font-medium text-slate-700">${r.amount}</div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                                <div className="text-sm text-slate-500">Proposed Settlement</div>
                                <div className="text-2xl font-bold text-indigo-600">${r.settlement.amount}</div>
                                <div className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded">
                                    {Math.round((r.settlement.amount / r.amount) * 100)}% Recovery
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleAdjudicate(r.caseId, 'APPROVE')}
                                    disabled={!!processing}
                                    className="bg-emerald-600 text-white hover:bg-emerald-700 px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                                >
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleAdjudicate(r.caseId, 'REJECT')}
                                    disabled={!!processing}
                                    className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                        <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 text-indigo-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">All caught up!</h3>
                        <p className="text-slate-500">No pending settlement requests.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
