import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Case } from '../../types';

export default function SLAAlerts() {
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                // Fetch all cases and filter on client side for now/simplicity, or better add backend filter
                const res = await api.get('/cases');

                // Filter for SLA risks
                const riskyCases = res.data.filter((c: Case) => {
                    const deadline = new Date(c.slaDeadline);
                    const now = new Date();
                    const hoursLeft = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
                    return c.status !== 'CLOSED' && (hoursLeft < 48 || c.status === 'SLA_BREACHED');
                });

                setCases(riskyCases);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch SLA cases", error);
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    const getStatusColor = (c: Case) => {
        if (c.status === 'SLA_BREACHED') return 'bg-red-50 text-red-700 border-red-200';
        return 'bg-amber-50 text-amber-700 border-amber-200';
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">SLA Monitoring</h1>
                <p className="text-slate-500 text-sm mt-1">Cases requiring immediate attention due to SLA deadlines</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-red-900">Breached Cases</p>
                        <h3 className="text-2xl font-bold text-red-700">{cases.filter(c => c.status === 'SLA_BREACHED').length}</h3>
                    </div>
                </div>
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-center gap-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                        <Clock className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-amber-900">Approaching Deadline</p>
                        <h3 className="text-2xl font-bold text-amber-700">{cases.filter(c => c.status !== 'SLA_BREACHED').length}</h3>
                    </div>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-center gap-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                        <CheckCircle className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-emerald-900">On Track</p>
                        <h3 className="text-2xl font-bold text-emerald-700">98.5%</h3>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
                        <tr>
                            <th className="px-6 py-3">Case ID</th>
                            <th className="px-6 py-3">Customer</th>
                            <th className="px-6 py-3">Amount</th>
                            <th className="px-6 py-3">Deadline</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {cases.map((c) => (
                            <tr key={c.caseId} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-900">{c.caseId}</td>
                                <td className="px-6 py-4 text-slate-600">
                                    {c.customerName}
                                </td>
                                <td className="px-6 py-4 font-mono font-medium">${c.amount.toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-slate-700">
                                        <Clock className="w-4 h-4" />
                                        {new Date(c.slaDeadline).toLocaleDateString()}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(c)}`}>
                                        {c.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <Link to={`/dca/case/${c.caseId}`} className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium">
                                        View <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
