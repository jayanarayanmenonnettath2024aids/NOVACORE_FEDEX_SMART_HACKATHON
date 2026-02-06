import { useState, useEffect } from 'react';
import { Activity, Search, Filter, Download } from 'lucide-react';
import api from '../../lib/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Define interface matching backend model
interface ActivityLog {
    _id: string;
    caseId: string;
    action: string;
    user: string;
    details: string;
    timestamp: string;
    role?: string; // Optional if not populated by backend yet
}

export default function ActivityLogs() {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const res = await api.get('/audit'); // Uses the route we just opened up
            setLogs(res.data);
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text('DCA Activity Logs Report', 14, 22);

        doc.setFontSize(11);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

        // Table Data
        const tableBody = logs.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.action.replace(/_/g, ' '),
            log.user,
            log.caseId || 'N/A',
            log.details
        ]);

        autoTable(doc, {
            head: [['Timestamp', 'Action', 'User', 'Case ID', 'Details']],
            body: tableBody,
            startY: 40,
            styles: { fontSize: 9 },
            headStyles: { fillColor: [79, 70, 229] } // Indigo-600 match
        });

        doc.save(`Activity_Logs_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Activity Logs</h1>
                    <p className="text-slate-500 text-sm mt-1">Audit trail of all actions performed within the DCA</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleExportPDF}
                        className="flex items-center px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Export PDF
                    </button>
                    <button className="flex items-center px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                        <Filter className="w-4 h-4 mr-2" />
                        Filter
                    </button>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">No activity logs found.</div>
                ) : (
                    <ul className="divide-y divide-slate-200">
                        {logs.map((log) => (
                            <li key={log._id} className="p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex items-start space-x-4">
                                    <div className={`mt-1 p-2 rounded-lg ${log.action.includes('BREACH') ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                        <Activity className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-sm font-semibold text-slate-900">{log.action.replace(/_/g, ' ')}</h4>
                                            <span className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1">{log.details}</p>
                                        <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                                            <span className="flex items-center gap-1">User: <span className="font-medium text-slate-700">{log.user}</span></span>
                                            {log.caseId && <span className="flex items-center gap-1">Case: <span className="font-medium text-slate-700">{log.caseId}</span></span>}
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
