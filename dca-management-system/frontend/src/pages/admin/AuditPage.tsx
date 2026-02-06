import { useState, useEffect, useMemo } from 'react';
import api from '../../lib/api';
import { Search, Filter, Shield, Clock, Download } from 'lucide-react';
import { AuditLog } from '../../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [actionFilter, setActionFilter] = useState('ALL');
    const [userFilter, setUserFilter] = useState('ALL');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const { data } = await api.get('/audit');
                // Ensure data matches AuditLog interface roughly
                setLogs(data.map((l: any) => ({
                    id: l._id,
                    action: l.action,
                    user: l.user,
                    userId: l.userId,
                    targetId: l.caseId || l.details, // Fallback
                    timestamp: l.timestamp,
                    details: l.details,
                    role: 'AGENT' // Mock role if not in log
                })));
            } catch (error) {
                console.error("Failed to fetch audit logs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const uniqueActions = useMemo(() => Array.from(new Set(logs.map(l => l.action))), [logs]);
    const uniqueUsers = useMemo(() => Array.from(new Set(logs.map(l => l.user))), [logs]);

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            const matchesSearch =
                log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (log.targetId && log.targetId.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;
            const matchesUser = userFilter === 'ALL' || log.user === userFilter;

            return matchesSearch && matchesAction && matchesUser;
        });
    }, [logs, searchTerm, actionFilter, userFilter]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Admin Audit Log Report', 14, 22);

        doc.setFontSize(11);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

        const tableBody = filteredLogs.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.action,
            log.user,
            log.targetId,
            log.details
        ]);

        autoTable(doc, {
            head: [['Timestamp', 'Action', 'User', 'Target ID', 'Details']],
            body: tableBody,
            startY: 40,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [44, 62, 80] }
        });

        doc.save(`Audit_Log_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    if (loading) return <div className="p-6">Loading audit logs...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Audit & Governance Log</h1>
                    <p className="text-slate-500 text-sm mt-1">Track all system activities and compliance events</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExportPDF}
                        className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <Download className="w-4 h-4" />
                        Export Log
                    </button>
                    <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Filter
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search logs by Details or ID..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-3">
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value)}
                    >
                        <option value="ALL">All Actions</option>
                        {uniqueActions.map(action => (
                            <option key={action} value={action}>{action}</option>
                        ))}
                    </select>

                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={userFilter}
                        onChange={(e) => setUserFilter(e.target.value)}
                    >
                        <option value="ALL">All Users</option>
                        {uniqueUsers.map(user => (
                            <option key={user} value={user}>{user}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Target ID</th>
                                <th className="px-6 py-4">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            {formatDate(log.timestamp)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${log.action.includes('LOGIN') ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                            log.action.includes('SLA') || log.action.includes('BREACH') ? 'bg-red-50 text-red-700 border-red-200' :
                                                'bg-indigo-50 text-indigo-700 border-indigo-200'
                                            }`}>
                                            {log.action.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
                                                {log.user.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-900">{log.user}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                        {log.targetId}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        {log.details}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredLogs.length === 0 && (
                    <div className="p-12 text-center text-slate-500">
                        <Shield className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-slate-900">No logs found</h3>
                        <p className="mt-1">Try adjusting your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
