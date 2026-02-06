import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Case, CaseStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
    Search,
    Clock,
    CheckCircle2,
    ArrowRight,
    Loader2
} from 'lucide-react';
import RippleLoader from '../../components/ui/RippleLoader';

export default function AgentDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [cases, setCases] = useState<Case[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        completed: 0,
        atRisk: 0 // Renamed from slaRisk to match backend
    });

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const [casesRes, statsRes] = await Promise.all([
                    api.get('/cases'),
                    api.get('/cases/stats/agent')
                ]);
                setCases(casesRes.data);

                // transform backend keys if needed
                setStats({
                    total: statsRes.data.totalCases,
                    pending: statsRes.data.activeCases,
                    completed: statsRes.data.closedCases,
                    atRisk: statsRes.data.atRisk + (statsRes.data.slaBreached || 0) // Sum for urgency
                });
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCases();
    }, [user?.id]);

    const handleGenerateData = async () => {
        setIsLoading(true);
        try {
            // Re-fetch
            const [casesRes, statsRes] = await Promise.all([
                api.get('/cases'),
                api.get('/cases/stats/agent')
            ]);
            setCases(casesRes.data);
            setStats({
                total: statsRes.data.totalCases,
                pending: statsRes.data.activeCases,
                completed: statsRes.data.closedCases,
                atRisk: statsRes.data.atRisk
            });
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const myCases = useMemo(() => {
        return cases.filter(c => {
            const matchesSearch =
                c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.customerName.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesSearch;
        }).sort((a, b) => new Date(a.slaDeadline).getTime() - new Date(b.slaDeadline).getTime());
    }, [searchTerm, cases]);

    const getPriorityColor = (score: number) => {
        if (score > 0.8) return 'text-red-600 bg-red-50 border-red-100';
        if (score > 0.5) return 'text-amber-600 bg-amber-50 border-amber-100';
        return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    };

    if (isLoading) {
        return <div className="flex h-96 items-center justify-center"><RippleLoader size={200} icon={<CheckCircle2 />} logoColor="#4f46e5" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Agent Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Welcome back, {user?.name}. Here is your workload overview.</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Total Cases</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Pending</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-slate-500 text-xs font-semibold uppercase">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-slate-500 text-xs font-semibold uppercase">SLA At Risk</p>
                    <p className="text-2xl font-bold text-red-600 mt-1">{stats.atRisk}</p>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900">Recent Cases</h2>
                <button onClick={() => navigate('/agent/list')} className="text-sm text-indigo-600 font-medium hover:underline">
                    View All Cases &rarr;
                </button>
            </div>

            {/* Case Cards Grid (Limited to 6) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myCases.slice(0, 6).map((c) => (
                    <div
                        key={c.caseId}
                        onClick={() => navigate(`/agent/case/${c.caseId}`)}
                        className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col"
                    >
                        <div className="p-5 flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <span className="font-mono text-xs text-slate-500">{c.caseId}</span>
                                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
                                        {c.customerName}
                                    </h3>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-bold border ${getPriorityColor(c.priorityScore)}`}>
                                    {(c.priorityScore * 100).toFixed(0)}% Pri
                                </span>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Amount Due</span>
                                    <span className="font-bold text-slate-900">${c.amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Status</span>
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'SLA_BREACHED' ? 'bg-red-100 text-red-700' :
                                        c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                        {c.status ? c.status.replace('_', ' ') : 'UNKNOWN'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">SLA Deadline</span>
                                    <span className={`flex items-center gap-1 ${new Date(c.slaDeadline) < new Date() ? 'text-red-600 font-medium' : 'text-slate-600'
                                        }`}>
                                        <Clock className="w-3 h-3" />
                                        {new Date(c.slaDeadline).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-xs text-slate-500">Click to view details</span>
                            <span className="text-sm font-medium text-indigo-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                                Open <ArrowRight className="w-4 h-4" />
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {myCases.length === 0 && (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200 border-dashed">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-slate-900">No cases assigned</h3>
                    <p className="mt-1">You currently have no active cases.</p>
                    <p className="text-xs text-slate-400 mt-4">Demo Mode: If you are testing, ask an Admin/Manager to assign cases.</p>
                </div>
            )}
        </div>
    );
}
