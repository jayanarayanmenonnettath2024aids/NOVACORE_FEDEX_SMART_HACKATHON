import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CaseStatus } from '../../types';
import api from '../../lib/api';
import {
    ArrowLeft,
    Calendar,
    DollarSign,
    CheckCircle2,
    Clock,
    Activity,
    History,
    FileText,
    Phone,
    Shield,
    User
} from 'lucide-react';
import Stepper, { Step } from '../../components/ui/Stepper';
import AlertBox from '../../components/AlertBox';
import RippleLoader from '../../components/ui/RippleLoader';

export default function CaseDetail() {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const [caseItem, setCaseItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Alert Box State
    const [alertConfig, setAlertConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: 'success' | 'error' | 'warning' | 'info';
        onConfirm?: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    const showAlert = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info', onConfirm?: () => void) => {
        setAlertConfig({
            isOpen: true,
            title,
            message,
            type,
            onConfirm
        });
    };

    const closeAlert = () => {
        setAlertConfig(prev => ({ ...prev, isOpen: false }));
    };

    useEffect(() => {
        const fetchCase = async () => {
            try {
                const { data } = await api.get(`/cases/${caseId}`);
                setCaseItem(data);
            } catch (error) {
                console.error("Failed to fetch case", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCase();
    }, [caseId]);

    const [activeTab, setActiveTab] = useState<'activity' | 'history' | 'notes'>('activity');
    const [noteContent, setNoteContent] = useState('');
    const [submittingNote, setSubmittingNote] = useState(false);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><RippleLoader size={200} icon={<Shield />} logoColor="#4f46e5" /></div>;
    }

    if (!caseItem) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <h2 className="text-2xl font-bold text-slate-800">Case Not Found</h2>
                <button
                    onClick={() => navigate('/admin/cases')}
                    className="mt-4 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Cases
                </button>
            </div>
        );
    }

    const getStatusColor = (status: CaseStatus) => {
        switch (status) {
            case 'OPEN': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'IN_PROGRESS': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'CLOSED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'SLA_BREACHED': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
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
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const timeLeft = (() => {
        const deadline = new Date(caseItem.slaDeadline).getTime();
        const now = new Date().getTime();
        const diff = deadline - now;

        if (diff < 0) return 'Expired';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        return `${days}d ${hours}h remaining`;
    })();


    const handleAddNote = async () => {
        if (!noteContent.trim()) return;
        setSubmittingNote(true);
        try {
            await api.post(`/cases/${caseId}/notes`, { content: noteContent });
            const { data } = await api.get(`/cases/${caseId}`);
            setCaseItem(data);
            setNoteContent('');
            setActiveTab('notes');
        } catch (error) {
            console.error("Failed to add note", error);
            showAlert("Error", "Failed to add note", "error");
        } finally {
            setSubmittingNote(false);
        }
    };

    const handleAssignAgent = async () => {
        const agentName = prompt("Enter Agent Name to assign:");
        if (!agentName) return;

        // In a real app, you'd pick from a list and get ID. Using mock ID for now.
        const agentId = `AGENT-${Math.floor(1000 + Math.random() * 9000)}`;

        try {
            await api.put(`/cases/${caseId}/assign`, { agentName, agentId });
            const { data } = await api.get(`/cases/${caseId}`);
            setCaseItem(data);
            showAlert("Success", "Agent assigned successfully", "success");
        } catch (error) {
            showAlert("Error", "Failed to assign agent", "error");
        }
    };

    const handleStatusUpdate = async () => {
        const newStatus = prompt("Enter new status (OPEN, IN_PROGRESS, CLOSED, SLA_BREACHED):");
        if (!newStatus) return;

        if (!['OPEN', 'IN_PROGRESS', 'CLOSED', 'SLA_BREACHED'].includes(newStatus)) {
            showAlert("Warning", "Invalid status", "warning");
            return;
        }

        try {
            await api.put(`/cases/${caseId}/status`, { status: newStatus, note: 'Status manually updated via Admin Portal' });
            const { data } = await api.get(`/cases/${caseId}`);
            setCaseItem(data);
            showAlert("Success", "Status updated successfully", "success");
        } catch (error) {
            showAlert("Error", "Failed to update status", "error");
        }
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/cases')}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">{caseItem.caseId}</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(caseItem.status)}`}>
                                {caseItem.status.replace('_', ' ')}
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                            <User className="w-3 h-3" /> {caseItem.customerName} •
                            <button
                                onClick={() => navigate(`/admin/person/${caseItem.customerId}`)}
                                className="font-mono text-xs text-indigo-500 hover:underline hover:text-indigo-700"
                            >
                                {caseItem.customerId}
                            </button>
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleStatusUpdate}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                    >
                        Edit Status
                    </button>
                    <button
                        onClick={handleAssignAgent}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"
                    >
                        Assign Agent
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Summary */}
                <div className="space-y-6">
                    {/* Key Metrics Card */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-1">Total Debt Amount</p>
                            <div className="text-3xl font-bold text-slate-900">{formatCurrency(caseItem.amount)}</div>
                            <div className="flex items-center gap-2 mt-2 text-sm">
                                <span className="text-emerald-600 font-medium">
                                    {formatCurrency(caseItem.totalRepaid || 0)} repaid
                                </span>
                                <span className="text-slate-300">|</span>
                                <span className="text-slate-500">
                                    {((caseItem.totalRepaid || 0) / caseItem.amount * 100).toFixed(0)}% recovered
                                </span>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-medium text-slate-500">Recovery Probability (AI)</p>
                                <span className={`text-sm font-bold ${(caseItem.recoveryProbability || 0) > 0.7 ? 'text-emerald-600' :
                                    (caseItem.recoveryProbability || 0) > 0.4 ? 'text-amber-500' : 'text-red-500'
                                    }`}>
                                    {((caseItem.recoveryProbability || 0) * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full ${(caseItem.recoveryProbability || 0) > 0.7 ? 'bg-emerald-500' :
                                        (caseItem.recoveryProbability || 0) > 0.4 ? 'bg-amber-500' : 'bg-red-500'
                                        }`}
                                    style={{ width: `${(caseItem.recoveryProbability || 0) * 100}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`p-2 rounded-lg ${timeLeft === 'Expired' ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-900">SLA Deadline</p>
                                    <p className={`text-xs font-bold mt-0.5 ${timeLeft === 'Expired' ? 'text-red-600' : 'text-slate-500'}`}>
                                        {timeLeft}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 pl-12">Due: {formatDate(caseItem.slaDeadline)}</p>
                        </div>

                        <div className="pt-6 border-t border-slate-100 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Risk Score (AI)</span>
                                <span className={`font-bold ${(caseItem.riskScore || 0) >= 70 ? 'text-red-600' :
                                        (caseItem.riskScore || 0) >= 30 ? 'text-amber-600' :
                                            'text-emerald-600'
                                    }`}>
                                    {caseItem.riskScore || 0} / 100
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Suggested Priority</span>
                                <span className={`font-bold ${caseItem.aiSuggestedPriority === 'HIGH' ? 'text-red-600' :
                                        caseItem.aiSuggestedPriority === 'MEDIUM' ? 'text-amber-600' :
                                            'text-slate-700'
                                    }`}>
                                    {caseItem.aiSuggestedPriority || 'LOW'}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Assigned DCA</span>
                                <span className="font-medium text-slate-900">{caseItem.assignedDCA || 'Unassigned'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Assigned Agent</span>
                                <span className="font-medium text-slate-900">{caseItem.assignedAgent || 'Unassigned'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Details & Activity */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Status Timeline */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-semibold text-slate-900 mb-6">Case Progress</h3>
                        <Stepper
                            initialStep={
                                caseItem.status === 'OPEN' ? 1 :
                                    caseItem.status === 'IN_PROGRESS' ? 2 :
                                        caseItem.status === 'CLOSED' ? 3 : 1
                            }
                            hideFooter={true}
                        >
                            <Step>
                                <div className="text-center py-4">
                                    <h4 className="text-lg font-bold text-slate-900">Case Opened</h4>
                                    <p className="text-slate-500 mt-2">The case has has been logged and is awaiting agent assignment.</p>
                                </div>
                            </Step>
                            <Step>
                                <div className="text-center py-4">
                                    <h4 className="text-lg font-bold text-slate-900">In Progress</h4>
                                    <p className="text-slate-500 mt-2">Agents are actively working on this case. Follow ups and notes are being recorded.</p>
                                </div>
                            </Step>
                            <Step>
                                <div className="text-center py-4">
                                    <h4 className="text-lg font-bold text-slate-900">Case Closed</h4>
                                    <p className="text-slate-500 mt-2">Debt recovered or case closed. Final documentation is being prepared.</p>
                                </div>
                            </Step>
                        </Stepper>
                    </div>

                    {/* Tabs Section */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                        <div className="flex border-b border-slate-200">
                            {[
                                { id: 'activity', label: 'Activity Log', icon: Activity },
                                { id: 'history', label: 'Person History', icon: History },
                                { id: 'notes', label: 'Notes', icon: FileText },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === tab.id
                                        ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30'
                                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="p-6">
                            {activeTab === 'activity' && (
                                <div className="space-y-6">
                                    {(caseItem.activityLogs && caseItem.activityLogs.length > 0) ? (
                                        caseItem.activityLogs.map((log: any) => (
                                            <div key={log.id} className="flex gap-4">
                                                <div className="flex flex-col items-center">
                                                    <div className="w-2 h-2 rounded-full bg-indigo-400 mt-2"></div>
                                                    <div className="w-0.5 h-full bg-slate-100 mt-1"></div>
                                                </div>
                                                <div className="pb-6">
                                                    <p className="text-sm font-medium text-slate-900">{log.action}</p>
                                                    <p className="text-sm text-slate-500 mt-1">{log.details}</p>
                                                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                                                        <span>{log.user}</span>
                                                        <span>•</span>
                                                        <span>{formatDate(log.timestamp)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-10 text-slate-400 italic">No activity recorded yet</div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Payment History (This Case)</h4>
                                        <button
                                            onClick={() => navigate(`/admin/person/${caseItem.customerId}`)}
                                            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                                        >
                                            View Full Person Profile <ArrowLeft className="w-3 h-3 rotate-180" />
                                        </button>
                                    </div>
                                    {(caseItem.paymentHistory && caseItem.paymentHistory.length > 0) ? (
                                        <table className="w-full text-sm text-left">
                                            <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                                                <tr>
                                                    <th className="px-4 py-3">Date</th>
                                                    <th className="px-4 py-3">Amount</th>
                                                    <th className="px-4 py-3">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {caseItem.paymentHistory.map((pay: any) => (
                                                    <tr key={pay.id}>
                                                        <td className="px-4 py-3 text-slate-600">{formatDate(pay.date)}</td>
                                                        <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(pay.amount)}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${pay.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' :
                                                                pay.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                                                                    'bg-red-100 text-red-700'
                                                                }`}>
                                                                {pay.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="text-center py-10 text-slate-400 italic">No payment history found</div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="space-y-6">
                                    {(caseItem.notes && caseItem.notes.length > 0) ? (
                                        caseItem.notes.map((note: any) => (
                                            <div key={note.id || Math.random()} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-semibold text-slate-900">{note.author}</span>
                                                    <span className="text-xs text-slate-500">{formatDate(note.timestamp)}</span>
                                                </div>
                                                <p className="text-sm text-slate-600 leading-relaxed">
                                                    {note.content}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-10 text-slate-400 italic">No notes added</div>
                                    )}
                                    <div className="mt-4">
                                        <textarea
                                            className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                            rows={3}
                                            placeholder="Add a new note..."
                                            value={noteContent}
                                            onChange={(e) => setNoteContent(e.target.value)}
                                        ></textarea>
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                onClick={handleAddNote}
                                                disabled={submittingNote || !noteContent.trim()}
                                                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                            >
                                                {submittingNote ? 'Adding...' : 'Add Note'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <AlertBox
                isOpen={alertConfig.isOpen}
                onClose={closeAlert}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
            />
        </div>
    );
}
