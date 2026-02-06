import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Case, CaseStatus } from '../../types';
import AlertBox from '../../components/AlertBox';
import {
    ArrowLeft,
    Phone,
    MapPin,
    Clock,
    Shield,
    DollarSign,
    AlertTriangle,
    Loader2,
    X
} from 'lucide-react';

export default function AgentCaseUpdate() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [caseItem, setCaseItem] = useState<Case | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Modal States
    const [activeModal, setActiveModal] = useState<'CALL' | 'VISIT' | 'PAYMENT' | 'SETTLEMENT' | 'NON_PAYMENT' | null>(null);

    // Form Data
    // Form Data
    const [callOutcome, setCallOutcome] = useState('CONNECTED');
    const [visitOutcome, setVisitOutcome] = useState('MET_CUSTOMER');
    const [paymentAmount, setPaymentAmount] = useState('');
    const [settlementAmount, setSettlementAmount] = useState('');
    const [paymentMode, setPaymentMode] = useState('ONLINE');

    // Non Payment Form Data
    const [nonPaymentReason, setNonPaymentReason] = useState('HARDSHIP');

    // Alert State
    const [alertConfig, setAlertConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: 'success' | 'error' | 'warning' | 'info';
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    const showAlert = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
        setAlertConfig({ isOpen: true, title, message, type });
    };

    useEffect(() => {
        const fetchCase = async () => {
            try {
                const res = await api.get(`/cases/${id}`);
                setCaseItem(res.data);
            } catch (error) {
                console.error("Failed to fetch case", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCase();
    }, [id]);

    const handleUpdateStatus = async (newStatus: CaseStatus, defaultNote: string = '') => {
        if (!caseItem) return;
        // Native confirm is okay for critical actions, but could also be custom modal. Keeping native for speed unless requested.
        if (!confirm(`Update status to ${newStatus}?`)) return;

        setIsSubmitting(true);
        try {
            const res = await api.put(`/cases/${caseItem.caseId}/status`, {
                status: newStatus,
                note: defaultNote || `Status updated to ${newStatus}`
            });
            setCaseItem(res.data);
            showAlert('Success', `Status updated to ${newStatus.replace('_', ' ')}`, 'success');
        } catch (error) {
            console.error("Failed to update status", error);
            showAlert('Error', 'Failed to update status', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveNote = async () => {
        if (!caseItem || !note.trim()) return;
        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/notes`, {
                content: note,
                actionType: 'NOTE_ADDED'
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
        } catch (error) {
            console.error("Failed to add note", error);
            showAlert('Error', 'Failed to add note', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogCall = async () => {
        if (!caseItem) return;
        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/notes`, {
                content: `Call Attempt: ${callOutcome}. ${note}`,
                actionType: 'CALL_ATTEMPT'
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
            setActiveModal(null);
            showAlert('Success', 'Call logged successfully', 'success');
        } catch (error) {
            showAlert('Error', 'Failed to log call', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogVisit = async () => {
        if (!caseItem) return;
        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/notes`, {
                content: `Field Visit: ${visitOutcome}. ${note}`,
                actionType: 'FIELD_VISIT'
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
            setActiveModal(null);
            showAlert('Success', 'Visit logged successfully', 'success');
        } catch (error) {
            showAlert('Error', 'Failed to log visit', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRecordPayment = async () => {
        if (!caseItem || !paymentAmount) return;

        const amountNum = parseFloat(paymentAmount);
        const remaining = caseItem.amount - (caseItem.totalRepaid || 0);

        if (amountNum > remaining) {
            showAlert('Overpayment Error', `Amount ($${amountNum}) exceeds remaining debt ($${remaining}).`, 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/payment`, {
                amount: paymentAmount,
                mode: paymentMode,
                notes: note
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
            setPaymentAmount('');
            setActiveModal(null);
            showAlert('Payment Recorded', 'Payment collected and verified successfully.', 'success');
        } catch (error: any) {
            console.error("Payment Error:", error);
            const msg = error.response?.data?.message || "Failed to record payment";
            showAlert('Payment Failed', msg, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRequestSettlement = async () => {
        if (!caseItem || !settlementAmount) return;

        const amountNum = parseFloat(settlementAmount);
        const remaining = caseItem.amount - (caseItem.totalRepaid || 0);

        if (amountNum >= remaining) {
            showAlert('Invalid Amount', `Settlement must be LESS than the current debt ($${remaining}).`, 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/settlement`, {
                amount: settlementAmount,
                remarks: note
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
            setSettlementAmount('');
            setActiveModal(null);
            showAlert('Request Sent', 'Settlement request submitted for approval.', 'success');
        } catch (error: any) {
            console.error("Settlement Error:", error);
            showAlert('Request Failed', error.response?.data?.message || "Failed to submit request", 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRequestNonPayment = async () => {
        if (!caseItem || !note.trim()) {
            showAlert('Required', 'Please provide a detailed justification in the remarks.', 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            await api.post(`/cases/${caseItem.caseId}/non-payment`, {
                reason: nonPaymentReason,
                description: note
            });
            const res = await api.get(`/cases/${id}`);
            setCaseItem(res.data);
            setNote('');
            setActiveModal(null);
            showAlert('Success', 'Case marked for Non-Payment Review.', 'success');
        } catch (error: any) {
            console.error("Non-Payment Error:", error);
            showAlert('Request Failed', error.response?.data?.message || "Failed to submit request", 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // SLA Helper
    const getSLAStatus = () => {
        if (!caseItem) return { color: 'bg-gray-100', text: 'Unknown', isRisk: false };
        const deadline = new Date(caseItem.slaDeadline);
        const now = new Date();
        const hoursLeft = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

        if (hoursLeft < 0) return { color: 'bg-red-50 border-red-200 text-red-700', text: 'SLA BREACHED', isRisk: true };
        if (hoursLeft < 48) return { color: 'bg-orange-50 border-orange-200 text-orange-700', text: `Risk: < ${Math.ceil(hoursLeft)} hrs`, isRisk: true };
        return { color: 'bg-emerald-50 border-emerald-200 text-emerald-700', text: `${Math.ceil(hoursLeft / 24)} Days Left`, isRisk: false };
    };

    if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    if (!caseItem) return <div className="p-8 text-center">Case not found</div>;

    const sla = getSLAStatus();

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20 relative">
            {/* SLA Banner */}
            {sla.isRisk && (
                <div className={`p-4 rounded-lg flex items-center justify-between ${sla.color} border shadow-sm animate-pulse`}>
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-bold uppercase tracking-wider">{sla.text}</span>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/agent/cases')}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        {caseItem.caseId}
                        <span className={`text-sm px-2 py-0.5 rounded border border-slate-200 font-normal text-slate-500`}>
                            {caseItem.status.replace('_', ' ')}
                        </span>
                    </h1>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Customer Context */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                            <DollarSign className="w-24 h-24 text-indigo-600" />
                        </div>
                        <div className="flex items-center gap-3 mb-4 relative z-10">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">{caseItem.customerName}</p>
                                <p className="text-xs text-slate-500">Customer (Masked)</p>
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t border-slate-100 relative z-10">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Total Due</span>
                                <span className="font-bold text-slate-900 text-xl">${caseItem.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Repaid</span>
                                <span className="font-medium text-emerald-600">${(caseItem.totalRepaid || 0).toLocaleString()}</span>
                            </div>

                            {caseItem.settlement?.status === 'APPROVED' && (
                                <div className="flex justify-between items-center text-sm bg-indigo-50 p-2 rounded-lg border border-indigo-100">
                                    <div className="flex items-center gap-1">
                                        <span className="text-indigo-700 font-semibold">Discounted Due</span>
                                        <Shield className="w-3 h-3 text-indigo-500" />
                                    </div>
                                    <span className="font-bold text-indigo-700 text-xl">
                                        ${caseItem.settlement.amount.toLocaleString()}
                                    </span>
                                </div>
                            )}

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">SLA Deadline</span>
                                <span className={`${sla.isRisk ? 'text-red-600 font-bold' : 'text-slate-900 font-medium'}`}>{new Date(caseItem.slaDeadline).toLocaleDateString()}</span>
                            </div>
                        </div>

                        <div className="mt-6 space-y-2 relative z-10">
                            <button onClick={() => setActiveModal('CALL')} className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 shadow-sm transition-colors">
                                <Phone className="w-4 h-4" /> Log Call
                            </button>
                            <button onClick={() => setActiveModal('VISIT')} className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                                <MapPin className="w-4 h-4" /> Log Visit
                            </button>
                            <button onClick={() => setActiveModal('PAYMENT')} className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 shadow-sm transition-colors">
                                <DollarSign className="w-4 h-4" /> Record Payment
                            </button>
                            <button onClick={() => setActiveModal('SETTLEMENT')} className="w-full flex items-center justify-center gap-2 bg-amber-500 text-white py-2 rounded-lg font-medium hover:bg-amber-600 shadow-sm transition-colors">
                                <AlertTriangle className="w-4 h-4" /> Request Discount
                            </button>
                            <button onClick={() => setActiveModal('NON_PAYMENT')} className="w-full flex items-center justify-center gap-2 bg-rose-50 text-rose-600 border border-rose-200 py-2 rounded-lg font-medium hover:bg-rose-100 shadow-sm transition-colors">
                                <X className="w-4 h-4" /> Report Non-Payment
                            </button>
                        </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-800 text-sm">
                        <p className="font-semibold mb-1 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Compliance Notice</p>
                        Always identify yourself as calling from DCA Alpha on behalf of FedEx. Do not disclose debt details to third parties.
                    </div>
                </div>

                {/* Right: Actions & History */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Notes & Status */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-semibold text-slate-900 mb-4">Quick Status Update</h3>
                        <div className="flex gap-2 mb-6">
                            {['IN_PROGRESS', 'CLOSED'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => handleUpdateStatus(status as CaseStatus)}
                                    disabled={caseItem.status === status || isSubmitting}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium border ${caseItem.status === status ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    Mark {status.replace('_', ' ')}
                                </button>
                            ))}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Internal Note / Remarks</label>
                            <textarea
                                className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                rows={3}
                                placeholder="Type a note here..."
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            ></textarea>
                            <div className="mt-3 flex justify-end">
                                <button
                                    onClick={handleSaveNote}
                                    disabled={!note.trim() || isSubmitting}
                                    className="px-5 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Saving...' : 'Add Note'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Masked History */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-semibold text-slate-900 mb-4 flex items-center justify-between">
                            <span>Activity History</span>
                            <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 flex items-center gap-1">
                                <Shield className="w-3 h-3" /> Read-Only
                            </span>
                        </h3>
                        <div className="space-y-0 relative border-l-2 border-slate-100 ml-3">
                            {caseItem.activityLogs?.length && caseItem.activityLogs.map((log, i) => (
                                <div key={i} className="mb-6 ml-6 relative">
                                    <span className={`absolute -left-[31px] top-0 flex items-center justify-center w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-100 ${log.action.includes('PAYMENT') ? 'bg-emerald-100 text-emerald-600' :
                                        log.action.includes('CALL') ? 'bg-blue-100 text-blue-600' :
                                            log.action.includes('BREACH') ? 'bg-red-100 text-red-600' :
                                                'bg-slate-100 text-slate-500'
                                        }`}>
                                        {log.action.includes('PAYMENT') ? <DollarSign className="w-4 h-4" /> :
                                            log.action.includes('CALL') ? <Phone className="w-4 h-4" /> :
                                                <Clock className="w-4 h-4" />}
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="text-xs text-slate-400 font-mono mb-0.5">{new Date(log.timestamp).toLocaleString()}</span>
                                        <span className="text-sm font-bold text-slate-800">{log.action.replace(/_/g, ' ')}</span>
                                        <span className="text-sm text-slate-600 mt-1">{log.details}</span>
                                        <span className="text-xs text-slate-400 mt-1">by {log.user}</span>
                                    </div>
                                </div>
                            ))}
                            {/* Fallback to simple notes if activities not populated yet or using old structure */}
                            {!caseItem.activityLogs?.length && caseItem.notes?.map((n, i) => (
                                <div key={'note' + i} className="mb-6 ml-6 relative">
                                    <span className="absolute -left-[31px] top-0 w-8 h-8 rounded-full bg-slate-100 border-2 border-white ring-1 ring-slate-100"></span>
                                    <div className="flex flex-col">
                                        <span className="text-xs text-slate-400 font-mono">{new Date(n.timestamp).toLocaleString()}</span>
                                        <span className="text-sm text-slate-600 mt-1">{n.content}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {activeModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-900">
                                {activeModal === 'CALL' && 'Log Call Attempt'}
                                {activeModal === 'VISIT' && 'Log Field Visit'}
                                {activeModal === 'PAYMENT' && 'Record Payment'}
                            </h3>
                            <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                        </div>

                        <div className="space-y-4">
                            {activeModal === 'CALL' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Outcome</label>
                                        <select className="w-full p-2 border border-slate-200 rounded-lg" value={callOutcome} onChange={(e) => setCallOutcome(e.target.value)}>
                                            <option value="CONNECTED">Connected</option>
                                            <option value="NO_ANSWER">No Answer</option>
                                            <option value="BUSY">Busy</option>
                                            <option value="WRONG_NUMBER">Wrong Number</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            {activeModal === 'VISIT' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Visit Outcome</label>
                                        <select className="w-full p-2 border border-slate-200 rounded-lg" value={visitOutcome} onChange={(e) => setVisitOutcome(e.target.value)}>
                                            <option value="MET_CUSTOMER">Met Customer</option>
                                            <option value="DOOR_LOCKED">Door Locked</option>
                                            <option value="ADDRESS_NOT_FOUND">Address Not Found</option>
                                            <option value="REFUSED_ENTRY">Refused Entry</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            {activeModal === 'PAYMENT' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount Collected ($)</label>
                                        <input type="number" className="w-full p-2 border border-slate-200 rounded-lg" placeholder="0.00" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Payment Mode</label>
                                        <select className="w-full p-2 border border-slate-200 rounded-lg" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                                            <option value="ONLINE">Online Transfer</option>
                                            <option value="CASH">Cash</option>
                                            <option value="CHEQUE">Cheque</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Additional Remarks</label>
                                <textarea className="w-full p-2 border border-slate-200 rounded-lg" rows={3} placeholder="Optional details..." value={note} onChange={(e) => setNote(e.target.value)}></textarea>
                            </div>

                            <button
                                onClick={activeModal === 'CALL' ? handleLogCall : activeModal === 'VISIT' ? handleLogVisit : activeModal === 'PAYMENT' ? handleRecordPayment : handleRequestSettlement}
                                disabled={isSubmitting}
                                className="w-full py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 mt-2"
                            >
                                {isSubmitting ? 'Saving...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Settlement Modal */}
            {activeModal === 'SETTLEMENT' && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-900">Request Settlement (Discount)</h3>
                            <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-amber-800 text-sm">
                                <p className="font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Important</p>
                                <p>Settlements require Admin approval. The case will remain open until approved.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Proposed Settlement Amount ($)</label>
                                <input
                                    type="number"
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="e.g. 5000"
                                    value={settlementAmount}
                                    onChange={(e) => setSettlementAmount(e.target.value)}
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                    Current Debt: ${(caseItem.amount - (caseItem.totalRepaid || 0)).toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Justification / Remarks</label>
                                <textarea
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    rows={3}
                                    placeholder="Why are we offering a discount?"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                            </div>

                            <button
                                onClick={handleRequestSettlement}
                                disabled={isSubmitting || !settlementAmount}
                                className="w-full py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 mt-2 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Sending Request...' : 'Submit Request'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Non Payment Modal */}
            {activeModal === 'NON_PAYMENT' && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-rose-600 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5" />
                                Report Non-Payment
                            </h3>
                            <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-rose-800 text-sm">
                                <p className="font-semibold">Case will be Flagged for Review</p>
                                <p>This marks the case as "Not Able to Pay". Admin will review and decide to Hold, Close, or Extend SLA.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Primary Reason</label>
                                <select
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                                    value={nonPaymentReason}
                                    onChange={(e) => setNonPaymentReason(e.target.value)}
                                >
                                    <option value="HARDSHIP">Financial Hardship</option>
                                    <option value="REFUSAL">Customer Refused to Pay</option>
                                    <option value="DISPUTE">Dispute / Fraud Claim</option>
                                    <option value="BANKRUPTCY">Bankruptcy</option>
                                    <option value="DECEASED">Deceased</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Explanation (Required)</label>
                                <textarea
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                                    rows={4}
                                    placeholder="Provide detailed context for the Admin..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                            </div>

                            <button
                                onClick={handleRequestNonPayment}
                                disabled={isSubmitting || !note.trim()}
                                className="w-full py-2 bg-rose-600 text-white rounded-lg font-medium hover:bg-rose-700 mt-2 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Report'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AlertBox
                isOpen={alertConfig.isOpen}
                onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
            />
        </div>
    );
}
