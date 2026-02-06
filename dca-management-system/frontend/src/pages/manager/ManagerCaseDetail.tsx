import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Case, User, CaseStatus } from '../../types';
import api from '../../lib/api';
import {
    ArrowLeft,
    Activity,
    FileText,
    Shield,
    User as UserIcon,
    EyeOff,
    Edit2,
    X,
    Check,
    Sparkles
} from 'lucide-react';
import AlertBox from '../../components/AlertBox';
import RippleLoader from '../../components/ui/RippleLoader';
import AgentRecommendationList from '../../components/AgentRecommendationList';

export default function ManagerCaseDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [caseItem, setCaseItem] = useState<Case | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'activity' | 'history' | 'notes'>('activity');
    const [agents, setAgents] = useState<User[]>([]);
    const [selectedAgent, setSelectedAgent] = useState('');
    const [selectedAgentName, setSelectedAgentName] = useState(''); // Separate name for UI display
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false); // New Modal State
    const [activeAssignTab, setActiveAssignTab] = useState<'AI' | 'MANUAL'>('AI');
    const [newStatus, setNewStatus] = useState<CaseStatus>('OPEN');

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
        const fetchCaseData = async () => {
            try {
                const res = await api.get(`/cases/${id}`);
                setCaseItem(res.data);
                if (res.data.assignedAgentId) {
                    setSelectedAgent(res.data.assignedAgentId);
                }
                if (res.data.status) {
                    setNewStatus(res.data.status);
                }
            } catch (error) {
                console.error("Failed to fetch case", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchAgents = async () => {
            try {
                const res = await api.get('/manager/agents');
                setAgents(res.data);
            } catch (error) {
                console.error("Failed to fetch agents", error);
            }
        };

        fetchCaseData();
        fetchAgents();
    }, [id]);

    const handleAssignAgent = async () => {
        if (!caseItem || !selectedAgent) return;

        try {
            // Updated to use pre-selected agent from modal
            const res = await api.put(`/cases/${id}/assign`, {
                agentId: selectedAgent,
                agentName: selectedAgentName // We need to capture this now
            });
            setCaseItem(res.data);
            showAlert('Success', 'Agent assigned successfully', 'success');
        } catch (error) {
            console.error("Failed to assign agent", error);
            showAlert('Error', 'Failed to assign agent', 'error');
        }
    };

    const handleUpdateStatus = async () => {
        try {
            const res = await api.put(`/cases/${id}`, { status: newStatus });
            setCaseItem(res.data);
            setIsStatusModalOpen(false);
            showAlert('Success', 'Status updated successfully', 'success');
        } catch (error) {
            console.error("Failed to update status", error);
            showAlert('Error', 'Failed to update status', 'error');
        }
    };

    if (loading) return <div className="p-10 flex justify-center"><RippleLoader size={200} icon={<Shield />} logoColor="#4f46e5" /></div>;

    if (!caseItem) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <h2 className="text-2xl font-bold text-slate-800">Case Not Found</h2>
                <button
                    onClick={() => navigate('/dca/cases')}
                    className="mt-4 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Cases
                </button>
            </div>
        );
    }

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

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/dca/cases')}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">{caseItem.caseId}</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${caseItem.status === 'SLA_BREACHED' ? 'bg-red-50 text-red-700 border-red-200' :
                                caseItem.status === 'CLOSED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}>
                                {caseItem.status.replace('_', ' ')}
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                            <UserIcon className="w-3 h-3" /> {caseItem.customerName}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsStatusModalOpen(true)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm flex items-center gap-2"
                    >
                        <Edit2 className="w-4 h-4" />
                        Update Status
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Summary */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-1">Total Debt Amount</p>
                            <div className="text-3xl font-bold text-slate-900">{formatCurrency(caseItem.amount)}</div>
                            <div className="w-full bg-slate-100 rounded-full h-2 mt-4">
                                <div
                                    className="h-2 rounded-full bg-indigo-500"
                                    style={{ width: `${Math.min(((caseItem.totalRepaid || 0) / caseItem.amount) * 100, 100)}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 text-right">{formatCurrency(caseItem.totalRepaid || 0)} repaid</p>
                        </div>

                        <div className="pt-6 border-t border-slate-100 space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">SLA Deadline</span>
                                <span className="font-medium text-slate-900">{new Date(caseItem.slaDeadline).toLocaleDateString()}</span>
                            </div>

                            {/* Agent Assignment Section */}
                            <div className="space-y-3">
                                <label className="text-sm font-medium text-slate-500 block">Assigned Agent</label>

                                {caseItem.assignedAgent ? (
                                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                                                {caseItem.assignedAgent.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">{caseItem.assignedAgent}</p>
                                                <p className="text-xs text-slate-500">Active</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setIsAssignModalOpen(true)}
                                            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                                        >
                                            Change
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setIsAssignModalOpen(true)}
                                        className="w-full flex items-center justify-center gap-2 p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors font-medium group"
                                    >
                                        <Sparkles className="w-4 h-4 text-indigo-600 group-hover:animate-pulse" />
                                        Assign Agent (AI Recommended)
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                        <div className="flex border-b border-slate-200">
                            {[
                                { id: 'activity', label: 'Activity Log', icon: Activity },
                                { id: 'history', label: 'Person History (Masked)', icon: EyeOff },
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
                                        caseItem.activityLogs.map((log) => (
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
                                        <div className="text-center py-10 text-slate-400 italic">No activity recorded for this case</div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <div className="space-y-6">
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-amber-800 text-sm">
                                        <Shield className="w-5 h-5 flex-shrink-0" />
                                        <p>Sensitive historical data is masked for privacy compliance.</p>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Masked Records</h4>
                                        <div className="space-y-2">
                                            {[1, 2, 3].map((i) => (
                                                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                                                    <span className="font-mono text-slate-400">REC-****-{1000 + i}</span>
                                                    <span className="text-slate-400 text-sm">**/**/****</span>
                                                    <span className="font-mono text-slate-400">$**,***.**</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="space-y-4">
                                    {(caseItem.notes && caseItem.notes.length > 0) ? (
                                        caseItem.notes.map((note) => (
                                            <div key={note.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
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
                                    <button className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition-colors text-sm font-medium">
                                        + Add Note
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Update Modal */}
            {isStatusModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-slate-900">Update Case Status</h3>
                            <button onClick={() => setIsStatusModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Select New Status</label>
                                <select
                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value as CaseStatus)}
                                >
                                    <option value="OPEN">Open</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="CLOSED">Closed (Resolved)</option>
                                    <option value="SLA_BREACHED">SLA Breached</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setIsStatusModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateStatus}
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                                >
                                    Update
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* AI Assignment Modal */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-indigo-600" /> Specify Agent
                            </h3>
                            <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex border-b border-slate-200 mb-4">
                            <button
                                onClick={() => setActiveAssignTab('AI')}
                                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2 ${activeAssignTab === 'AI'
                                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <Sparkles className="w-4 h-4" /> AI Recommended
                            </button>
                            <button
                                onClick={() => setActiveAssignTab('MANUAL')}
                                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2 ${activeAssignTab === 'MANUAL'
                                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <UserIcon className="w-4 h-4" /> Manual Select
                            </button>
                        </div>

                        <div className="mb-6 min-h-[300px]">
                            {activeAssignTab === 'AI' ? (
                                <AgentRecommendationList
                                    caseId={id || ''}
                                    currentAgentId={caseItem.assignedAgentId as string}
                                    onSelectAgent={(agentId, agentName) => {
                                        setSelectedAgent(agentId);
                                        setSelectedAgentName(agentName);
                                    }}
                                />
                            ) : (
                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-slate-700">Select from Full Agent List</label>
                                    <select
                                        className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        size={10}
                                        value={selectedAgent}
                                        onChange={(e) => {
                                            const agent = agents.find(a => a._id === e.target.value);
                                            setSelectedAgent(e.target.value);
                                            if (agent) setSelectedAgentName(agent.name);
                                        }}
                                    >
                                        {agents.map(agent => (
                                            <option key={agent._id} value={agent._id} className="p-2 border-b border-slate-100 last:border-0 hover:bg-slate-100 cursor-pointer">
                                                {agent.name} {agent.dcaId ? `(${agent.dcaId})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-slate-500">Showing all active agents for your agency.</p>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                            <div className="text-sm text-slate-600">
                                {selectedAgentName ? (
                                    <span>Selected: <span className="font-bold text-indigo-700">{selectedAgentName}</span></span>
                                ) : (
                                    <span className="text-slate-400 italic">No agent selected</span>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsAssignModalOpen(false)}
                                    className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        handleAssignAgent();
                                        setIsAssignModalOpen(false);
                                    }}
                                    disabled={!selectedAgent}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    Confirm Assignment
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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
