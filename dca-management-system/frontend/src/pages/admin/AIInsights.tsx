import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Case } from '../../types';
import { Shield, AlertTriangle, TrendingUp, BrainCircuit } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

export default function AIInsights() {
    const navigate = useNavigate();
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const { data } = await api.get('/cases');
                setCases(data);
            } catch (error) {
                console.error("Failed to fetch cases for insights", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    if (loading) return <div className="p-6">Loading insights...</div>;

    const highRiskCases = cases.filter(c => (c.recoveryProbability || 0) < 0.4 && c.status !== 'CLOSED');
    const mediumRiskCases = cases.filter(c => (c.recoveryProbability || 0) >= 0.4 && (c.recoveryProbability || 0) < 0.7 && c.status !== 'CLOSED');
    const lowRiskCases = cases.filter(c => (c.recoveryProbability || 0) >= 0.7 && c.status !== 'CLOSED');

    const riskData = [
        { name: 'High Risk', value: highRiskCases.length, color: '#ef4444' },
        { name: 'Medium Risk', value: mediumRiskCases.length, color: '#f59e0b' },
        { name: 'Low Risk', value: lowRiskCases.length, color: '#10b981' },
    ];

    const priorityCases = cases
        .filter(c => c.status !== 'CLOSED')
        .sort((a, b) => b.priorityScore - a.priorityScore)
        .slice(0, 5);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-100 rounded-xl text-violet-600">
                    <BrainCircuit className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">AI Insights & Risk Intelligence</h1>
                    <p className="text-slate-500 text-sm">Predictive analytics and risk classification</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Risk Distribution Chart */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-900 mb-4">Risk Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={riskData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {riskData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <RechartsTooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                        <p className="text-sm text-slate-600 bg-red-50 p-2 rounded border border-red-100">
                            <strong>{highRiskCases.length} High Risk cases</strong> require immediate intervention.
                        </p>
                    </div>
                </div>

                {/* Priority Cases List */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        Top Priority Cases (Action Required)
                    </h3>
                    <div className="overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Case ID</th>
                                    <th className="px-4 py-3">Customer</th>
                                    <th className="px-4 py-3">Priority Score</th>
                                    <th className="px-4 py-3">Risk Factor</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {priorityCases.map(c => (
                                    <tr key={c.caseId} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-mono text-indigo-600">{c.caseId}</td>
                                        <td className="px-4 py-3">{c.customerName}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-indigo-600 rounded-full"
                                                        style={{ width: `${c.priorityScore * 100}%` }}
                                                    />
                                                </div>
                                                <span className="font-bold">{(c.priorityScore * 100).toFixed(0)}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${(c.recoveryProbability || 0) < 0.4 ? 'bg-red-100 text-red-700' :
                                                    (c.recoveryProbability || 0) < 0.7 ? 'bg-amber-100 text-amber-700' :
                                                        'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {(c.recoveryProbability || 0) < 0.4 ? 'High Risk' :
                                                    (c.recoveryProbability || 0) < 0.7 ? 'Medium Risk' : 'Low Risk'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                onClick={() => navigate(`/admin/case/${c.caseId}`)}
                                                className="text-indigo-600 hover:text-indigo-800 font-medium"
                                            >
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* AI Explanation Section */}
            <div className="bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl p-8 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                        <Shield className="w-6 h-6" />
                        Start Recovery Strategy #4
                    </h3>
                    <p className="text-indigo-100 max-w-2xl mb-6">
                        AI analysis suggests that <strong>DCA-Alpha</strong> has a 15% higher success rate with "High Risk" cases when contact is made between 10 AM - 2 PM. Recommendation: Schedule automated SMS reminders for this cohort.
                    </p>
                    <button className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-opacity">
                        Apply Strategy
                    </button>
                </div>
                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500 opacity-20 rounded-full translate-y-1/2 -translate-x-1/3 blur-2xl"></div>
            </div>
        </div>
    );
}
