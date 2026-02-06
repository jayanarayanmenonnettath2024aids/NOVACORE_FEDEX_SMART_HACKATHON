import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Case, CaseStatus } from '../../types';
import {
    Search,
    Filter,
    Clock,
    ArrowRight,
    Loader2
} from 'lucide-react';

export default function AgentMyCases() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
    const [sortBy, setSortBy] = useState<'SLA' | 'PRIORITY'>('SLA');
    const [cases, setCases] = useState<Case[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const res = await api.get('/cases');
                setCases(res.data);
            } catch (error) {
                console.error("Failed to fetch cases", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCases();
    }, []);

    const filteredCases = useMemo(() => {
        return cases.filter(c => {
            const matchesSearch =
                c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.customerName.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

            return matchesSearch && matchesStatus;
        }).sort((a, b) => {
            if (sortBy === 'PRIORITY') {
                return b.priorityScore - a.priorityScore; // Descending priority
            }
            // Default SLA
            return new Date(a.slaDeadline).getTime() - new Date(b.slaDeadline).getTime(); // Ascending date
        });
    }, [searchTerm, statusFilter, sortBy, cases]);

    const getPriorityColor = (score: number) => {
        if (score > 0.8) return 'text-red-600 bg-red-50 border-red-100';
        if (score > 0.5) return 'text-amber-600 bg-amber-50 border-amber-100';
        return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    };

    if (isLoading) {
        return <div className="flex h-96 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">My Cases</h1>
                    <p className="text-slate-500 text-sm mt-1">Found {filteredCases.length} cases matching your criteria.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Case ID or Customer..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'ALL')}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="SLA_BREACHED">SLA Breached</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'SLA' | 'PRIORITY')}
                    >
                        <option value="SLA">Deadline</option>
                        <option value="PRIORITY">Priority</option>
                    </select>
                </div>
            </div>

            {/* Cases List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                            <th className="px-4 py-3">Case ID</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">SLA Deadline</th>
                            <th className="px-4 py-3">Priority</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredCases.map((c) => (
                            <tr key={c.caseId} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => navigate(`/agent/case/${c.caseId}`)}>
                                <td className="px-4 py-3 font-mono text-xs">{c.caseId}</td>
                                <td className="px-4 py-3 font-medium text-slate-900">{c.customerName}</td>
                                <td className="px-4 py-3 text-slate-700">${c.amount.toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'SLA_BREACHED' ? 'bg-red-100 text-red-700' :
                                        c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                        {c.status ? c.status.replace('_', ' ') : 'UNKNOWN'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`flex items-center gap-1 ${new Date(c.slaDeadline) < new Date() ? 'text-red-600 font-medium' : 'text-slate-600'}`}>
                                        <Clock className="w-3 h-3" />
                                        {new Date(c.slaDeadline).toLocaleDateString()}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-0.5 rounded text-xs border ${getPriorityColor(c.priorityScore)}`}>
                                        {(c.priorityScore * 100).toFixed(0)}%
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <button className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50">
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredCases.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                                    No cases found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
