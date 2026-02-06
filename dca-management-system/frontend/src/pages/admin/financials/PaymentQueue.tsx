import { useEffect, useState } from 'react';
import { adminService } from '../../../services/adminService';
import RippleLoader from '../../../components/ui/RippleLoader';
import { Check, X, Search } from 'lucide-react';

export default function PaymentQueue() {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);

    const fetchQueue = async () => {
        try {
            const data = await adminService.getPendingFinancials();
            setPayments(data.payments);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQueue();
    }, []);

    const handleVerify = async (caseId: string, paymentId: string, verdict: 'APPROVE' | 'REJECT') => {
        setProcessing(paymentId);
        try {
            const reason = verdict === 'REJECT' ? prompt('Reason for rejection?') : null;
            if (verdict === 'REJECT' && !reason) {
                setProcessing(null);
                return;
            }

            await adminService.verifyPayment(caseId, paymentId, verdict, reason || undefined);
            setPayments(prev => prev.filter(p => p.paymentId !== paymentId));
        } catch (error) {
            alert('Failed to process payment');
        } finally {
            setProcessing(null);
        }
    };

    if (loading) return <div className="p-12 flex justify-center"><RippleLoader size={150} logoColor="#4f46e5" /></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Payment Verification Queue</h1>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <tr>
                            <th className="px-6 py-4">Case ID / Customer</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Method</th>
                            <th className="px-6 py-4">Reference</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {payments.length > 0 ? (
                            payments.map((p) => (
                                <tr key={p.paymentId} className="hover:bg-slate-50">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900">{p.caseId}</div>
                                        <div className="text-sm text-slate-500">{p.customerName}</div>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-emerald-600">
                                        ${p.amount}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                                            {p.method}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">
                                        {p.referenceId || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {new Date(p.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleVerify(p.caseId, p.paymentId, 'APPROVE')}
                                                disabled={!!processing}
                                                className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 p-2 rounded-lg transition-colors"
                                            >
                                                <Check className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleVerify(p.caseId, p.paymentId, 'REJECT')}
                                                disabled={!!processing}
                                                className="bg-red-100 text-red-700 hover:bg-red-200 p-2 rounded-lg transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                    <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Check className="w-6 h-6 text-emerald-500" />
                                    </div>
                                    <p>All payments verified!</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
