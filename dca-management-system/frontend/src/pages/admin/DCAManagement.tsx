import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { DCA } from '../../types';
import { Plus, Search, CheckCircle, XCircle, Building2, ChevronRight, Loader2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AlertBox from '../../components/AlertBox';
import RippleLoader from '../../components/ui/RippleLoader';

export default function DCAManagement() {
    const navigate = useNavigate();
    const [dcas, setDcas] = useState<DCA[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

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

    // Form State
    const [newDCA, setNewDCA] = useState({ name: '', code: '', contactEmail: '', supportedRegions: [] as string[] });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        fetchDCAs();
    }, []);

    const fetchDCAs = async () => {
        try {
            const data = await adminService.getAllDCAs();
            setDcas(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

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

    const handleCreateDCA = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFormError('');

        try {
            await adminService.createDCA(newDCA);
            await fetchDCAs();
            setIsModalOpen(false);
            setNewDCA({ name: '', code: '', contactEmail: '', supportedRegions: [] });
            showAlert('Success', 'DCA created successfully', 'success');
        } catch (error: any) {
            setFormError(error.response?.data?.message || 'Failed to create DCA');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = (dca: DCA) => {
        const action = dca.status === 'ACTIVE' ? 'deactivate' : 'activate';

        showAlert(
            `Confirm ${action}`,
            `Are you sure you want to ${action} ${dca.name}?`,
            'warning',
            async () => {
                try {
                    closeAlert();
                    await adminService.updateDCAStatus(dca._id, dca.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
                    await fetchDCAs();
                    showAlert('Success', `DCA ${dca.status === 'ACTIVE' ? 'deactivated' : 'activated'} successfully`, 'success');
                } catch (error) {
                    showAlert('Error', 'Failed to update status', 'error');
                }
            }
        );
    };

    const filteredDCAs = dcas.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) return <div className="flex h-96 items-center justify-center"><RippleLoader size={200} icon={<Building2 />} logoColor="#4f46e5" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">DCA Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage Debt Collection Agencies and their status.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                >
                    <Plus className="w-4 h-4" /> Add New DCA
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search DCA by Name or Code..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* DCA Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4">DCA Info</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Cases Assigned</th>
                            <th className="px-6 py-4">Performance</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredDCAs.map(dca => (
                            <tr key={dca._id} className="hover:bg-slate-50 group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                                            <Building2 className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">{dca.name}</p>
                                            <p className="text-xs text-slate-500 font-mono">{dca.code}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${dca.status === 'ACTIVE'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}>
                                        {dca.status === 'ACTIVE' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                                        {dca.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="font-semibold text-slate-900">{dca.totalCasesAssigned}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-indigo-500"
                                                style={{ width: `${(dca.performanceScore || 0) * 100}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-slate-600">{((dca.performanceScore || 0) * 100).toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={() => handleToggleStatus(dca)}
                                            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${dca.status === 'ACTIVE'
                                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                                                }`}
                                        >
                                            {dca.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => navigate(`/admin/dca/${dca._id}`)}
                                            className="bg-indigo-50 text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-100 transition-colors"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredDCAs.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                    No DCAs found. Click "Add New DCA" to create one.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create DCA Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-900">Register New DCA</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><XCircle className="w-5 h-5" /></button>
                        </div>

                        {formError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4" />
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateDCA} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">DCA Name</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="e.g. Apex Recoveries"
                                    value={newDCA.name}
                                    onChange={e => setNewDCA({ ...newDCA, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">DCA Code</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-mono"
                                    placeholder="e.g. DCA-APEX"
                                    value={newDCA.code}
                                    onChange={e => setNewDCA({ ...newDCA, code: e.target.value.toUpperCase() })}
                                />
                                <p className="text-xs text-slate-500 mt-1">Unique identifier (leave blank to auto-generate)</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                                <input
                                    type="email"
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="admin@apex.com"
                                    value={newDCA.contactEmail}
                                    onChange={e => setNewDCA({ ...newDCA, contactEmail: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Supported Regions</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTRAL'].map(region => (
                                        <label key={region} className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={newDCA.supportedRegions.includes(region)}
                                                onChange={(e) => {
                                                    const checked = e.target.checked;
                                                    setNewDCA(prev => ({
                                                        ...prev,
                                                        supportedRegions: checked
                                                            ? [...prev.supportedRegions, region]
                                                            : prev.supportedRegions.filter(r => r !== region)
                                                    }));
                                                }}
                                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span>{region}</span>
                                        </label>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-1">Select all regions this DCA operates in.</p>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create DCA'}
                                </button>
                            </div>
                        </form>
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
