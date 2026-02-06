import { useState, useEffect } from "react";
import { Users, TrendingUp, AlertCircle, Clock, ArrowRight, Activity, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { RecoveryChart } from "../../components/RecoveryChart";
import { MOCK_AUDIT_LOGS } from "../../data/mockData";
import api from "../../lib/api";
import RippleLoader from "../../components/ui/RippleLoader";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ManagerDashboard() {
    const [stats, setStats] = useState({
        totalCases: 0,
        completedCases: 0,
        pendingCases: 0,
        slaBreached: 0,
        recoveryRate: 0
    });
    const [agents, setAgents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const recentActivity = MOCK_AUDIT_LOGS.slice(0, 5); // Still mock until audit API is ready

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const statsRes = await api.get('/manager/stats');
                setStats(statsRes.data);

                const agentsRes = await api.get('/manager/agents');
                setAgents(agentsRes.data);

                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const handleExportReport = async () => {
        setExporting(true);
        try {
            // 1. Fetch Cases Data (as it's not loaded in dashboard by default)
            const casesRes = await api.get('/cases');
            const cases = casesRes.data;

            // 2.  Initialize PDF
            const doc = new jsPDF();
            const dateStr = new Date().toLocaleDateString();

            // --- Title Page / Header ---
            doc.setFontSize(22);
            doc.setTextColor(40, 40, 40);
            doc.text('DCA Manager Report', 14, 22);

            doc.setFontSize(11);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
            doc.text(`Agency: My DCA`, 14, 36);

            // --- Section 1: Agent Performance ---
            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('Assigned Agents', 14, 50);

            const agentsTableBody = agents.map(agent => [
                agent.name,
                agent.email,
                agent.status,
                agent.activeCases || 0,
                agent.supportedRegions?.join(', ') || 'N/A'
            ]);

            autoTable(doc, {
                startY: 55,
                head: [['Name', 'Email', 'Status', 'Active Cases', 'Regions']],
                body: agentsTableBody,
                headStyles: { fillColor: [79, 70, 229] }, // Indigo 600
                styles: { fontSize: 9 }
            });

            // --- Section 2: Assigned Cases ---
            // Get the Y position where the previous table ended
            const finalY = (doc as any).lastAutoTable.finalY || 150;

            doc.setFontSize(16);
            doc.text('Assigned Cases Overview', 14, finalY + 15);

            const casesTableBody = cases.map((c: any) => [
                c.caseId,
                c.customerName,
                `$${c.amount}`,
                c.status.replace('_', ' '),
                c.priorityScore.toFixed(2),
                c.assignedAgent || 'Unassigned',
                new Date(c.slaDeadline).toLocaleDateString()
            ]);

            autoTable(doc, {
                startY: finalY + 20,
                head: [['Case ID', 'Customer', 'Amount', 'Status', 'Priority', 'Agent', 'SLA Deadline']],
                body: casesTableBody,
                headStyles: { fillColor: [16, 185, 129] }, // Emerald 500
                styles: { fontSize: 8 }
            });

            // Save PDF
            doc.save(`DCA_Report_${new Date().toISOString().split('T')[0]}.pdf`);

        } catch (error) {
            console.error("Failed to generate report", error);
            alert("Failed to generate report. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    if (loading) return <div className="flex h-96 items-center justify-center"><RippleLoader size={200} icon={<TrendingUp />} logoColor="#10b981" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">DCA Manager Overview</h1>
                    <p className="text-slate-500 text-sm mt-1">Performance tracking and agent management</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                        Assigned Agency: <span className="font-semibold text-slate-700">My DCA</span>
                    </div>
                    <button
                        onClick={handleExportReport}
                        disabled={exporting}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                        {exporting ? (
                            <span className="flex items-center gap-2">Generating...</span>
                        ) : (
                            <span className="flex items-center gap-2"><Download className="w-4 h-4" /> Export Report</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Manager KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Users className="w-16 h-16 text-indigo-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">Active Agents</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-2">{agents.length}</p>
                    <p className="text-xs text-indigo-600/80 mt-1 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Total Agents
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="w-16 h-16 text-emerald-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">Recovery Rate</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-2">{stats.recoveryRate || 0}%</p>
                    <p className="text-xs text-emerald-600/80 mt-1">Based on closed cases</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock className="w-16 h-16 text-amber-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">Pending Cases</p>
                    <p className="text-3xl font-bold text-amber-500 mt-2">{stats.pendingCases || 0}</p>
                    <p className="text-xs text-amber-600/80 mt-1">Active workload</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <AlertCircle className="w-16 h-16 text-red-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">SLA Breached</p>
                    <p className="text-3xl font-bold text-red-500 mt-2">{stats.slaBreached}</p>
                    <p className="text-xs text-red-600/80 mt-1">Cases exceeded deadline</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Chart Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-xl p-6 h-80 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-slate-900">Recovery Trends</h3>
                            <select className="text-sm border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                                <option>Last 6 Months</option>
                            </select>
                        </div>
                        <div className="h-full pt-2">
                            <RecoveryChart data={(stats as any).recoveryTrend} />
                        </div>
                    </div>

                    {/* Agent Performance Table */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="font-semibold text-slate-900">Agent Performance</h3>
                            <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">View All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
                                    <tr>
                                        <th className="px-6 py-3">Agent</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Cases</th>
                                        <th className="px-6 py-3">Target</th>
                                        <th className="px-6 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {agents.map((agent) => (
                                        <tr key={agent.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900 flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-sm">
                                                    {agent.name.charAt(0)}
                                                </div>
                                                <span>{agent.name}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                    Online
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 font-mono">
                                                {Math.floor(Math.random() * 20) + 5}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="w-full bg-slate-100 rounded-full h-1.5 max-w-[80px]">
                                                    <div
                                                        className="bg-indigo-600 h-1.5 rounded-full"
                                                        style={{ width: `${Math.floor(Math.random() * 40) + 60}%` }}
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                                                    <ArrowRight className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column - Recent Activity */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm h-full flex flex-col">
                    <div className="p-6 border-b border-slate-200">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-indigo-500" />
                            Recent Activity
                        </h3>
                    </div>
                    <div className="flex-1 overflow-auto p-4 space-y-4">
                        {recentActivity.map((log) => (
                            <div key={log.id} className="flex gap-3 text-sm p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${log.action.includes('SLA') ? 'bg-red-500' : 'bg-indigo-500'
                                    }`} />
                                <div>
                                    <p className="font-medium text-slate-900">{log.action.replace('_', ' ')}</p>
                                    <p className="text-slate-500 text-xs mt-0.5 max-w-[200px] truncate">{log.details}</p>
                                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400">
                                        <span>{log.user}</span>
                                        <span>•</span>
                                        <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        <Link to="/admin/audit" className="block text-center text-xs text-indigo-600 hover:text-indigo-800 font-medium pt-2">
                            View Full Audit Log
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
