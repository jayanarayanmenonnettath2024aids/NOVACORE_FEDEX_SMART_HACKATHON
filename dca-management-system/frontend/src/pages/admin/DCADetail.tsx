import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import api from '../../lib/api';
import { DCA, Case, User } from '../../types';
import { ArrowLeft, Loader2, Play, Pause, AlertTriangle, UserPlus, Users } from 'lucide-react';
import { RecoveryChart } from "../../components/RecoveryChart";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "../../components/ui/sheet";

export default function DCADetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dca, setDca] = useState<DCA | null>(null);
    const [stats, setStats] = useState<any>(null);
    const [cases, setCases] = useState<Case[]>([]);
    const [managers, setManagers] = useState<User[]>([]); // Managers list
    const [isLoading, setIsLoading] = useState(true);

    // Manager Modal
    const [isAddManagerOpen, setIsAddManagerOpen] = useState(false);
    const [newManager, setNewManager] = useState({ name: '', email: '', password: '' });
    const [isCreatingManager, setIsCreatingManager] = useState(false);

    // Region Edit State
    const [isEditingRegions, setIsEditingRegions] = useState(false);
    const [editedRegions, setEditedRegions] = useState<string[]>([]);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            try {
                const data = await adminService.getDCADetails(id);
                setDca(data.dca);
                setStats(data.stats);
                setCases(data.cases);

                const mgrs = await adminService.getDCAManagers(id);
                setManagers(mgrs);
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const handleToggleStatus = async () => {
        if (!dca) return;
        if (!confirm(`Are you sure you want to ${dca.status === 'ACTIVE' ? 'deactivate' : 'activate'} this DCA?`)) return;

        try {
            const updated = await adminService.updateDCAStatus(dca._id, dca.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
            setDca(updated);
        } catch (error) {
            alert('Status update failed');
        }
    };

    const handleUpdateRegions = async () => {
        if (!dca) return;
        try {
            // We need a specific endpoint for updating details, or use generic update
            // Assuming adminService.updateDCA(id, data) exists or we use direct axios
            // Checking adminService... if not exists, I'll fallback to generic put
            // For now, let's assume we can add a method or use Existing 'updateDCA' if available. 
            // In DCAManagement we used create. 
            // Let's rely on api call here to be safe:
            const res = await api.put(`/admin/dca/${dca._id}`, { supportedRegions: editedRegions });
            setDca({ ...dca, supportedRegions: editedRegions });
            setIsEditingRegions(false);
            alert('Regions updated successfully');
        } catch (error) {
            console.error(error);
            alert('Failed to update regions');
        }
    };

    const handleCreateManager = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        setIsCreatingManager(true);
        try {
            await adminService.createDCAManager(id, newManager);
            const mgrs = await adminService.getDCAManagers(id);
            setManagers(mgrs);
            setIsAddManagerOpen(false);
            setNewManager({ name: '', email: '', password: '' });
            alert('Manager created successfully');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to create manager');
        } finally {
            setIsCreatingManager(false);
        }
    };

    const handleToggleManagerStatus = async (mgr: User) => {
        if (!mgr._id) return;
        if (!confirm(`Toggle status for ${mgr.name}?`)) return;
        try {
            const newStatus = mgr.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
            await adminService.updateManagerStatus(mgr._id, newStatus);
            // Update local state
            setManagers(managers.map(m => m._id === mgr._id ? { ...m, status: newStatus } : m));
        } catch (error) {
            alert('Failed to update manager status');
        }
    };

    if (isLoading) return <div className="flex h-96 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
    if (!dca) return <div>DCA Not Found</div>;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/admin/dca')} className="p-2 hover:bg-slate-100 rounded-full">
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{dca.name}</h1>
                        <div className="flex items-center gap-2 mt-1 lowercase">
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-xs font-mono text-slate-600">{dca.code}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${dca.status === 'ACTIVE' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>{dca.status}</span>

                            {/* Supported Regions Display */}
                            <div className="flex items-center gap-1 ml-2">
                                <span className="text-xs text-slate-500 font-medium mr-1">Regions:</span>
                                {(dca.supportedRegions && dca.supportedRegions.length > 0) ? (
                                    dca.supportedRegions.map(r => (
                                        <span key={r} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-bold uppercase border border-indigo-100">{r}</span>
                                    ))
                                ) : (
                                    <span className="text-xs text-slate-400 italic">None</span>
                                )}

                                <button
                                    onClick={() => {
                                        setEditedRegions(dca.supportedRegions || []);
                                        setIsEditingRegions(true);
                                    }}
                                    className="ml-2 px-2 py-0.5 text-xs text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded transition-colors"
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <button
                        onClick={handleToggleStatus}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${dca.status === 'ACTIVE' ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            }`}
                    >
                        {dca.status === 'ACTIVE' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {dca.status === 'ACTIVE' ? 'Deactivate Agency' : 'Activate Agency'}
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Assigned Cases</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalAssigned}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Total Debt Assigned</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">${stats.totalDebt.toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Total Recovered</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-2">${stats.totalRepaid.toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">SLA Breaches</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">{stats.breached}</p>
                </div>
            </div>

            {/* Recent Cases */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                    <h3 className="text-lg font-bold text-slate-900">Recent Assigned Cases</h3>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                            <th className="px-6 py-3">Case ID</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Amount</th>
                            <th className="px-6 py-3">Assigned Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cases.map(c => (
                            <tr key={c.caseId}>
                                <td className="px-6 py-4 font-mono text-xs">{c.caseId}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'SLA_BREACHED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {c.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4">${c.amount.toLocaleString()}</td>
                                <td className="px-6 py-4 text-slate-500">
                                    {new Date().toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Managers List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Users className="w-5 h-5" /> DCA Managers
                    </h3>
                    <button
                        onClick={() => setIsAddManagerOpen(true)}
                        disabled={dca.status !== 'ACTIVE'}
                        className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-100 disabled:opacity-50"
                    >
                        + Add Manager
                    </button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                            <th className="px-6 py-3">Name</th>
                            <th className="px-6 py-3">Email (Login ID)</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {managers.map(mgr => (
                            <tr key={mgr._id}>
                                <td className="px-6 py-4 font-medium text-slate-900">{mgr.name}</td>
                                <td className="px-6 py-4 font-mono text-xs">{mgr.email}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${mgr.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                        {mgr.status || 'ACTIVE'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleToggleManagerStatus(mgr)}
                                        className="text-slate-500 hover:text-indigo-600 text-xs underline"
                                    >
                                        {mgr.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {managers.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                                    No managers assigned.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Manager Modal - Keeping as Modal for consistency with User Create */}
            {isAddManagerOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Add DCA Manager</h3>
                        <form onSubmit={handleCreateManager} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                                <input
                                    type="text" required
                                    className="w-full p-2 border border-slate-200 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={newManager.name}
                                    onChange={e => setNewManager({ ...newManager, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Email (Login ID)</label>
                                <input
                                    type="email" required
                                    className="w-full p-2 border border-slate-200 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={newManager.email}
                                    onChange={e => setNewManager({ ...newManager, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Temporary Password</label>
                                <input
                                    type="text" required
                                    className="w-full p-2 border border-slate-200 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={newManager.password}
                                    onChange={e => setNewManager({ ...newManager, password: e.target.value })}
                                    minLength={6}
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsAddManagerOpen(false)} className="flex-1 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
                                <button type="submit" disabled={isCreatingManager} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                                    {isCreatingManager ? 'Creating...' : 'Create Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Region Edit Sheet - Using Shadcn/UI Sheet */}
            <Sheet open={isEditingRegions} onOpenChange={setIsEditingRegions}>
                <SheetContent side="right" className="w-[400px] sm:w-[540px]">
                    <SheetHeader>
                        <SheetTitle>Edit Supported Regions</SheetTitle>
                        <SheetDescription>
                            Select the regions where this DCA operates. Cases from these regions will be automatically assigned here.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="py-6">
                        <div className="grid grid-cols-1 gap-4">
                            {['NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTRAL'].map(region => (
                                <label key={region} className="flex items-center space-x-3 p-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={editedRegions.includes(region)}
                                        onChange={(e) => {
                                            const checked = e.target.checked;
                                            setEditedRegions(prev => checked ? [...prev, region] : prev.filter(r => r !== region));
                                        }}
                                        className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="font-medium text-slate-700">{region}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <SheetFooter>
                        <button
                            onClick={handleUpdateRegions}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 w-full"
                        >
                            Save Changes
                        </button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}
