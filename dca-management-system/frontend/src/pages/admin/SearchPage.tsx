import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Search, ArrowRight, User, Hash, AlertCircle } from 'lucide-react';
import { Case } from '../../types';

export default function SearchPage() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'ALL' | 'NAME' | 'CASE_ID' | 'CUSTOMER_ID'>('ALL');
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const { data } = await api.get('/cases');
                setCases(data);
            } catch (error) {
                console.error("Failed to fetch cases for search", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    const results = useMemo(() => {
        if (!searchTerm.trim()) return [];

        const term = searchTerm.toLowerCase();

        return cases.filter(c => {
            if (filterType === 'CASE_ID') return c.caseId.toLowerCase().includes(term);
            if (filterType === 'CUSTOMER_ID') return c.customerId.toLowerCase().includes(term);
            if (filterType === 'NAME') return c.customerName.toLowerCase().includes(term);

            // ALL
            return (
                c.caseId.toLowerCase().includes(term) ||
                c.customerId.toLowerCase().includes(term) ||
                c.customerName.toLowerCase().includes(term)
            );
        }).map(c => {
            // Ranking Logic
            let score = 0;
            if (c.caseId.toLowerCase() === term) score += 100;
            if (c.customerId.toLowerCase() === term) score += 100;
            if (c.customerName.toLowerCase().includes(term)) score += 50;
            if (c.status === 'SLA_BREACHED') score += 20;
            if (c.status === 'IN_PROGRESS') score += 10;

            return { ...c, relevanceScore: score };
        }).sort((a, b) => b.relevanceScore - a.relevanceScore);

    }, [searchTerm, filterType, cases]);

    if (loading) return <div className="p-12 text-center text-slate-500">Initializing Search Index...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-8 py-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-slate-900">Global Search</h1>
                <p className="text-slate-500">Find any case or customer across the system</p>
            </div>

            {/* Search Box */}
            <div className="bg-white p-2 rounded-2xl shadow-lg border border-slate-200 flex items-center gap-2 max-w-2xl mx-auto">
                <div className="pl-4 text-slate-400">
                    <Search className="w-6 h-6" />
                </div>
                <input
                    type="text"
                    className="flex-1 h-12 text-lg outline-none bg-transparent placeholder:text-slate-300"
                    placeholder="Search by ID, Name, or Case Number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                />
                <select
                    className="h-10 px-4 bg-slate-50 border-l border-slate-200 text-sm font-medium text-slate-600 outline-none cursor-pointer hover:bg-slate-100 transition-colors rounded-r-xl"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                >
                    <option value="ALL">All Fields</option>
                    <option value="CASE_ID">Case ID</option>
                    <option value="CUSTOMER_ID">Customer ID</option>
                    <option value="NAME">Name</option>
                </select>
            </div>

            {/* Results */}
            <div className="space-y-4">
                {searchTerm && (
                    <p className="text-sm font-medium text-slate-500 mb-4 px-2">
                        Found {results.length} results
                    </p>
                )}

                {results.map((result) => (
                    <div
                        key={result.caseId}
                        onClick={() => navigate(`/admin/case/${result.caseId}`)}
                        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-lg ${result.status === 'SLA_BREACHED' ? 'bg-red-50 text-red-500' :
                                    result.status === 'CLOSED' ? 'bg-emerald-50 text-emerald-500' :
                                        'bg-indigo-50 text-indigo-500'
                                    }`}>
                                    <Hash className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                            {result.caseId}
                                        </h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${result.status === 'OPEN' ? 'bg-blue-50 border-blue-100 text-blue-600' :
                                            result.status === 'IN_PROGRESS' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                                result.status === 'CLOSED' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                                    'bg-red-50 border-red-100 text-red-600'
                                            }`}>
                                            {result.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <User className="w-3 h-3" />
                                            {result.customerName}
                                        </span>
                                        <span className="text-slate-300">|</span>
                                        <span>{result.customerId}</span>
                                        <span className="text-slate-300">|</span>
                                        <span className="font-medium text-slate-700">
                                            ${result.amount.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                {result.relevanceScore > 50 && (
                                    <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-2 py-1 rounded">
                                        Top Match
                                    </span>
                                )}
                                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                ))}

                {searchTerm && results.length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                        <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No results found for "{searchTerm}"</p>
                    </div>
                )}
            </div>
        </div>
    );
}
