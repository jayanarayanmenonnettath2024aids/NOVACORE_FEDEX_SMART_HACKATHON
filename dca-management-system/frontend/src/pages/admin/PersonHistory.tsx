import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { ArrowLeft, User, TrendingUp, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { RecoveryChart } from '../../components/RecoveryChart';
import { Case } from '../../types';

interface PersonStats {
    totalDebt: number;
    totalRepaid: number;
    activeCases: number;
    closedCases: number;
    repaymentAccuracy: number;
}

export default function PersonHistory() {
    const { customerId } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState<PersonStats | null>(null);
    const [cases, setCases] = useState<Case[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await api.get(`/cases/person/${customerId}`);
                setStats(data.stats);
                setCases(data.cases);
                setCustomerName(data.customerName);
            } catch (error) {
                console.error("Failed to fetch person history", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [customerId]);

    if (loading) return <div className="p-6">Loading history...</div>;
    if (!stats) return <div className="p-6">Customer not found</div>;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-10">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{customerName}</h1>
                    <p className="text-slate-500 text-sm flex items-center gap-2">
                        Customer ID: <span className="font-mono text-xs">{customerId}</span>
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Total Debt</p>
                    <p className="text-2xl font-bold text-slate-900 mt-2">{formatCurrency(stats.totalDebt)}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Repayment Accuracy</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className={`text-2xl font-bold ${stats.repaymentAccuracy > 80 ? 'text-emerald-600' : 'text-amber-500'}`}>
                            {stats.repaymentAccuracy}%
                        </span>
                        <CheckCircle2 className="w-5 h-5 text-slate-400" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Active Cases</p>
                    <p className="text-2xl font-bold text-amber-600 mt-2">{stats.activeCases}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Closed Cases</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-2">{stats.closedCases}</p>
                </div>
            </div>

            {/* Cases History Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-900">Case History</h3>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3">Case ID</th>
                            <th className="px-6 py-3">Amount</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cases.map((c) => (
                            <tr key={c.caseId} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-indigo-600">{c.caseId}</td>
                                <td className="px-6 py-4 font-medium">{formatCurrency(c.amount)}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${c.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                                            c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                                c.status === 'CLOSED' ? 'bg-emerald-100 text-emerald-700' :
                                                    'bg-red-100 text-red-700'
                                        }`}>
                                        {c.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500">
                                    {new Date(c.slaDeadline).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => navigate(`/admin/case/${c.caseId}`)}
                                        className="text-indigo-600 hover:text-indigo-800 font-medium text-xs"
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
