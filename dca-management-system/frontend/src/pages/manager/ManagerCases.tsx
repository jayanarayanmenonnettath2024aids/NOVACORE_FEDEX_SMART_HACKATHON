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
    Clock,
    MoreHorizontal
} from 'lucide-react';
import RippleLoader from '../../components/ui/RippleLoader';

type SortField = 'amount' | 'priorityScore' | 'slaDeadline';
type SortOrder = 'asc' | 'desc';

export default function ManagerCases() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
    const [sortField, setSortField] = useState<SortField>('priorityScore');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCases();
    }, []);

    const fetchCases = async () => {
        try {
            const res = await api.get('/cases');
            setCases(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch cases", error);
            setLoading(false);
        }
    };

    const filteredCases = useMemo(() => {
        return cases.filter(c => {
            const matchesSearch =
                c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.customerName.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

            return matchesSearch && matchesStatus;
        }).sort((a, b) => {
            let valA = a[sortField];
            let valB = b[sortField];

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
    }, [cases, searchTerm, statusFilter, sortField, sortOrder]);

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



    if (loading) {
        return <div className="flex justify-center items-center h-96"><RippleLoader size={200} icon={<Search />} logoColor="#4f46e5" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Assigned Cases</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage cases assigned to your DCA</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Export List
                    </button>
                    <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                        Bulk Assign
                    </button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search cases..."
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
                                        Priority <SortIcon field="priorityScore" />
                                    </div>
                                </th>
                                <th className="px-6 py-4">Assigned Agent</th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('slaDeadline')}>
                                    <div className="flex items-center gap-1">
                                        SLA Deadline <SortIcon field="slaDeadline" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredCases.length > 0 ? (
                                filteredCases.map((c) => (
                                    <tr
                                        key={c.caseId}
                                        onClick={() => navigate(`/dca/case/${c.caseId}`)}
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
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {c.assignedAgent ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                                                        {c.assignedAgent.charAt(0)}
                                                    </div>
                                                    <span className="text-sm text-slate-700">{c.assignedAgent}</span>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 italic text-sm">Unassigned</span>
                                            )}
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
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                                        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Search className="w-8 h-8 text-slate-300" />
                                        </div>
                                        <h3 className="text-lg font-medium text-slate-900">No cases found</h3>
                                        <p className="mt-1">Try adjusting your filters or search terms.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
