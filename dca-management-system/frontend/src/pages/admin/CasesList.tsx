import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Case, CaseStatus } from '../../types';
import api from '../../lib/api';
import {
    Search,
    Filter,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    AlertTriangle,
    CheckCircle2,
    Clock,
    MoreHorizontal
} from 'lucide-react';
import CreateCaseModal from '../../components/CreateCaseModal';
import RippleLoader from '../../components/ui/RippleLoader';

type SortField = 'amount' | 'priorityScore' | 'slaDeadline';
type SortOrder = 'asc' | 'desc';

export default function CasesList() {
    const navigate = useNavigate();
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const fetchCases = async () => {
        try {
            const { data } = await api.get('/cases');
            setCases(data);
        } catch (error) {
            console.error("Failed to fetch cases", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCases();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><RippleLoader size={200} icon={<Search />} logoColor="#4f46e5" /></div>;
    }

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
    const [dcaFilter, setDcaFilter] = useState<string>('ALL');
    const [sortField, setSortField] = useState<SortField>('priorityScore');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    const uniqueDCAs = useMemo(() => {
        const dcas = new Set(cases.map(c => c.assignedDCA).filter(Boolean));
        return Array.from(dcas);
    }, [cases]);

    const filteredCases = useMemo(() => {
        return cases.filter(c => {
            const matchesSearch =
                c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.customerName.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
            const matchesDCA = dcaFilter === 'ALL' || c.assignedDCA === dcaFilter;

            return matchesSearch && matchesStatus && matchesDCA;
        }).sort((a, b) => {
            let valA = a[sortField];
            let valB = b[sortField];

            // Handle undefined/nulls safely
            if (valA === undefined) valA = 0;
            if (valB === undefined) valB = 0;
            if (typeof valA === 'string') valA = new Date(valA).getTime();
            if (typeof valB === 'string') valB = new Date(valB).getTime();

            if (sortOrder === 'asc') {
                return valA > valB ? 1 : -1;
            } else {
                return valA < valB ? 1 : -1;
            }
        });
    }, [searchTerm, statusFilter, dcaFilter, sortField, sortOrder]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ArrowUpDown className="w-4 h-4 text-slate-400" />;
        return sortOrder === 'asc' ?
            <ArrowUp className="w-4 h-4 text-indigo-600" /> :
            <ArrowDown className="w-4 h-4 text-indigo-600" />;
    };

    const getStatusColor = (status: CaseStatus) => {
        switch (status) {
            case 'OPEN': return 'bg-blue-100 text-blue-700';
            case 'IN_PROGRESS': return 'bg-amber-100 text-amber-700';
            case 'CLOSED': return 'bg-emerald-100 text-emerald-700';
            case 'SLA_BREACHED': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Case Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage and track all debt collection cases</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Export
                    </button>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        + New Case
                    </button>
                </div>
            </div>

            <CreateCaseModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchCases}
            />

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Case ID or Customer Name..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-3">
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'ALL')}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="CLOSED">Closed</option>
                        <option value="SLA_BREACHED">SLA Breached</option>
                    </select>

                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={dcaFilter}
                        onChange={(e) => setDcaFilter(e.target.value)}
                    >
                        <option value="ALL">All Agencies</option>
                        {uniqueDCAs.map(dca => (
                            <option key={dca} value={dca!}>{dca}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4">Case ID / Customer</th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('amount')}>
                                    <div className="flex items-center gap-1">
                                        Amount <SortIcon field="amount" />
                                    </div>
                                </th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('priorityScore')}>
                                    <div className="flex items-center gap-1">
                                        Priority (AI) <SortIcon field="priorityScore" />
                                    </div>
                                </th>
                                <th className="px-6 py-4">Risk Score</th>
                                <th className="px-6 py-4">Assigned DCA</th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('slaDeadline')}>
                                    <div className="flex items-center gap-1">
                                        SLA Deadline <SortIcon field="slaDeadline" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredCases.map((c) => (
                                <tr
                                    key={c.caseId}
                                    onClick={() => navigate(`/admin/case/${c.caseId}`)}
                                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                                >
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900">{c.caseId}</div>
                                        <div className="text-sm text-slate-500">{c.customerName}</div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        {formatCurrency(c.amount)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(c.status)}`}>
                                            {c.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-full max-w-[80px] h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${c.priorityScore > 0.8 ? 'bg-red-500' :
                                                        c.priorityScore > 0.5 ? 'bg-amber-500' : 'bg-emerald-500'
                                                        }`}
                                                    style={{ width: `${c.priorityScore * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-medium text-slate-700">
                                                {(c.priorityScore * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {c.riskScore !== undefined ? (
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${c.riskScore >= 70 ? 'bg-red-50 text-red-700 border-red-200' :
                                                    c.riskScore >= 30 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                        'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                }`}>
                                                {c.riskScore} / 100
                                            </span>
                                        ) : <span className="text-xs text-slate-400">-</span>}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {c.assignedDCA || <span className="text-slate-400 italic">Unassigned</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            {new Date(c.slaDeadline) < new Date() && c.status !== 'CLOSED' ? (
                                                <AlertTriangle className="w-4 h-4 text-red-500" />
                                            ) : (
                                                <Clock className="w-4 h-4 text-slate-400" />
                                            )}
                                            <span className={`${new Date(c.slaDeadline) < new Date() && c.status !== 'CLOSED'
                                                ? 'text-red-600 font-medium'
                                                : 'text-slate-600'
                                                }`}>
                                                {formatDate(c.slaDeadline)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-full hover:bg-indigo-50">
                                            <MoreHorizontal className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredCases.length === 0 && (
                    <div className="p-12 text-center text-slate-500">
                        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">No cases found</h3>
                        <p className="mt-1">Try adjusting your search or filters.</p>
                    </div>
                )}

                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
                    <div>Showing {filteredCases.length} cases</div>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 border border-slate-200 rounded hover:bg-white disabled:opacity-50" disabled>Previous</button>
                        <button className="px-3 py-1 border border-slate-200 rounded hover:bg-white disabled:opacity-50" disabled>Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
