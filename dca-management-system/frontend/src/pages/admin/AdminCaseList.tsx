import { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/adminService';
import { Case, DCA, CaseStatus } from '../../types';
import { Search, Filter, ArrowRight, CheckCircle, AlertTriangle, Building, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import CreateCaseModal from '../../components/CreateCaseModal';
import AlertBox from '../../components/AlertBox';
import RippleLoader from '../../components/ui/RippleLoader';

export default function AdminCaseList() {
    const navigate = useNavigate();

    // Data
    const [cases, setCases] = useState<Case[]>([]);
    const [dcas, setDcas] = useState<DCA[]>([]);

    // UI State
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL'); // ALL, OPEN, etc.
    const [dcaFilter, setDcaFilter] = useState<string>('ALL'); // ALL, UNASSIGNED, or DCA Code

    // Selection
    const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([]);

    // Assignment Modal
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [targetDCA, setTargetDCA] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);

    // Create Case Modal
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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
        const loadData = async () => {
            try {
                const [casesRes, dcasData] = await Promise.all([
                    api.get('/cases'),
                    adminService.getAllDCAs()
                ]);
                setCases(casesRes.data);
                setDcas(dcasData);
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // Filter Logic
    const filteredCases = useMemo(() => {
        return cases.filter(c => {
            const matchesSearch = c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.customerName.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

            let matchesDCA = true;
            if (dcaFilter === 'UNASSIGNED') matchesDCA = !c.assignedDCA;
            else if (dcaFilter !== 'ALL') matchesDCA = c.assignedDCA === dcaFilter;

            return matchesSearch && matchesStatus && matchesDCA;
        });
    }, [cases, searchTerm, statusFilter, dcaFilter]);

    // Handlers
    const toggleSelectCase = (id: string) => {
        if (selectedCaseIds.includes(id)) {
            setSelectedCaseIds(selectedCaseIds.filter(cid => cid !== id));
        } else {
            setSelectedCaseIds([...selectedCaseIds, id]);
        }
    };

    const toggleSelectAll = () => {
        if (selectedCaseIds.length === filteredCases.length) {
            setSelectedCaseIds([]);
        } else {
            setSelectedCaseIds(filteredCases.map(c => c.caseId));
        }
    };

    const handleAssign = async () => {
        if (!targetDCA) return;
        setIsAssigning(true);
        try {
            await adminService.assignCasesToDCA(selectedCaseIds, targetDCA);

            // Refresh Data
            const casesRes = await api.get('/cases');
            setCases(casesRes.data);

            setIsAssignModalOpen(false);
            setSelectedCaseIds([]);
            setTargetDCA('');
            showAlert('Success', 'Cases assigned successfully', 'success');
        } catch (error) {
            console.error(error);
            showAlert('Error', 'Assignment failed', 'error');
        } finally {
            setIsAssigning(false);
        }
    };

    if (isLoading) return <div className="flex h-96 items-center justify-center"><RippleLoader size={200} icon={<Briefcase />} logoColor="#4f46e5" /></div>;

    const activeDCAs = dcas.filter(d => d.status === 'ACTIVE');

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Case Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Assign and manage cases across various DCAs.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        + New Case
                    </button>
                    {selectedCaseIds.length > 0 && (
                        <button
                            onClick={() => setIsAssignModalOpen(true)}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium animate-in fade-in"
                        >
                            <Briefcase className="w-4 h-4" />
                            Assign {selectedCaseIds.length} Case(s)
                        </button>
                    )}
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search Cases..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="CLOSED">Closed</option>
                        <option value="SLA_BREACHED">SLA Breached</option>
                    </select>
                    <select
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700"
                        value={dcaFilter}
                        onChange={(e) => setDcaFilter(e.target.value)}
                    >
                        <option value="ALL">All DCAs</option>
                        <option value="UNASSIGNED">Unassigned Only</option>
                        <optgroup label="Specific DCA">
                            {dcas.map(d => (
                                <option key={d._id} value={d.code}>{d.name} ({d.code})</option>
                            ))}
                        </optgroup>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3 w-10">
                                <input type="checkbox" onChange={toggleSelectAll} checked={selectedCaseIds.length === filteredCases.length && filteredCases.length > 0} />
                            </th>
                            <th className="px-4 py-3">Case ID</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Assigned DCA</th>
                            <th className="px-4 py-3">SLA</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredCases.map(c => (
                            <tr key={c.caseId} className="hover:bg-slate-50 group">
                                <td className="px-4 py-3">
                                    <input type="checkbox" checked={selectedCaseIds.includes(c.caseId)} onChange={() => toggleSelectCase(c.caseId)} />
                                </td>
                                <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900">{c.caseId}</td>
                                <td className="px-4 py-3">{c.customerName}</td>
                                <td className="px-4 py-3 font-medium">${c.amount.toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'SLA_BREACHED' ? 'bg-red-100 text-red-700' :
                                        c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                            c.status === 'CLOSED' ? 'bg-slate-100 text-slate-600' :
                                                'bg-blue-100 text-blue-700'
                                        }`}>
                                        {c.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    {c.assignedDCA ? (
                                        <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                                            <Building className="w-3 h-3 text-slate-400" />
                                            {c.assignedDCA}
                                        </span>
                                    ) : (
                                        <span className="text-slate-400 italic text-xs">Unassigned</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-xs text-slate-500">
                                    {new Date(c.slaDeadline).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredCases.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        No cases match the selected filters.
                    </div>
                )}
            </div>

            {/* Assignment Modal */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Assign Cases to DCA</h3>
                        <p className="text-sm text-slate-500 mb-4">
                            You are about to assign <strong className="text-slate-900">{selectedCaseIds.length}</strong> selected cases to a Debt Collection Agency.
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Select Active DCA</label>
                            <select
                                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                value={targetDCA}
                                onChange={(e) => setTargetDCA(e.target.value)}
                            >
                                <option value="">Select a DCA...</option>
                                {activeDCAs.map(d => (
                                    <option key={d._id} value={d.code}>{d.name} ({d.code})</option>
                                ))}
                            </select>
                            {activeDCAs.length === 0 && (
                                <p className="text-xs text-red-500 mt-2">No Active DCAs found. Please register one first.</p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsAssignModalOpen(false)}
                                className="flex-1 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAssign}
                                disabled={!targetDCA || isAssigning}
                                className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {isAssigning ? 'Assigning...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <CreateCaseModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={async () => {
                    const res = await api.get('/cases');
                    setCases(res.data);
                }}
            />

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
