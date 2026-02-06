import { useState, useEffect } from 'react';
import { Plus, Search, Mail, Shield, AlertCircle, CheckCircle, X, Edit, Ban, Check } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "../../components/ui/sheet";
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface Agent {
    _id: string;
    name: string;
    email: string;
    activeCases: number;
    status: 'ACTIVE' | 'INACTIVE';
    supportedRegions: string[];
}

export default function AgentManagement() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        supportedRegions: [] as string[]
    });

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const res = await api.get('/manager/agents');
            setAgents(res.data);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching agents:', error);
            setIsLoading(false);
        }
    };

    const handleCreateAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/manager/agents', formData);
            setIsCreateModalOpen(false);
            setIsCreateModalOpen(false);
            setFormData({ name: '', email: '', password: '', supportedRegions: [] });
            fetchAgents();
        } catch (error) {
            console.error('Error creating agent:', error);
            alert('Failed to create agent');
        }
    };

    const handleUpdateAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAgent) return;

        try {
            await api.put(`/manager/agents/${selectedAgent._id}`, {
                name: formData.name,
                email: formData.email,
                supportedRegions: formData.supportedRegions,
                ...(formData.password ? { password: formData.password } : {})
            });
            setIsEditModalOpen(false);
            setIsEditModalOpen(false);
            setFormData({ name: '', email: '', password: '', supportedRegions: [] });
            setSelectedAgent(null);
            fetchAgents();
        } catch (error) {
            console.error('Error updating agent:', error);
            alert('Failed to update agent');
        }
    };

    const toggleAgentStatus = async (agent: Agent) => {
        const newStatus = agent.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        if (!confirm(`Are you sure you want to change ${agent.name}'s status to ${newStatus}?`)) return;

        try {
            await api.put(`/manager/agents/${agent._id}`, { status: newStatus });
            fetchAgents();
        } catch (error) {
            console.error('Error updating agent status:', error);
            alert('Failed to update status');
        }
    };

    const openEditModal = (agent: Agent) => {
        setSelectedAgent(agent);
        setFormData({
            name: agent.name,
            email: agent.email,
            password: '',
            supportedRegions: agent.supportedRegions || []
        });
        setIsEditModalOpen(true);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Agent Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage your team members and their access</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Agent
                </button>
            </div>

            {/* Agent List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
                        <tr>
                            <th className="px-6 py-3">Agent Name</th>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Active Cases</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {agents.length > 0 ? (
                            agents.map((agent) => (
                                <tr key={agent._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                            {agent.name.charAt(0)}
                                        </div>
                                        {agent.name}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">{agent.email}</td>
                                    <td className="px-6 py-4 font-mono">{agent.activeCases}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${agent.status === 'ACTIVE'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                            : 'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${agent.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'
                                                }`}></span>
                                            {agent.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 flex gap-2">
                                        <button
                                            onClick={() => openEditModal(agent)}
                                            className="text-indigo-600 hover:text-indigo-800 font-medium text-xs p-1 hover:bg-indigo-50 rounded"
                                            title="Edit Agent"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => toggleAgentStatus(agent)}
                                            className={`${agent.status === 'ACTIVE'
                                                ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                                                : 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
                                                } font-medium text-xs p-1 rounded`}
                                            title={agent.status === 'ACTIVE' ? "Deactivate Agent" : "Activate Agent"}
                                        >
                                            {agent.status === 'ACTIVE' ? <Ban className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                    No agents found. Create one to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create/Edit Modal */}
            {/* Create/Edit Sheet */}
            <Sheet open={isCreateModalOpen || isEditModalOpen} onOpenChange={(open) => {
                if (!open) {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                }
            }}>
                <SheetContent className="overflow-y-auto">
                    <SheetHeader className="mb-6">
                        <SheetTitle>
                            {isEditModalOpen ? 'Edit Agent Details' : 'Register New Agent'}
                        </SheetTitle>
                        <SheetDescription>
                            {isEditModalOpen
                                ? 'Update the agent information below.'
                                : 'Enter the details for the new agent.'}
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={isEditModalOpen ? handleUpdateAgent : handleCreateAgent} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Full Name</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-background px-3 py-2 pl-9 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-background px-3 py-2 pl-9 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="agent@company.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {isEditModalOpen ? 'New Password (leave blank to keep)' : 'Password'}
                            </label>
                            <div className="relative">
                                <Shield className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                <input
                                    type="password"
                                    required={!isEditModalOpen}
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-background px-3 py-2 pl-9 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Supported Regions</label>
                            <div className="grid grid-cols-2 gap-2 border border-slate-200 p-3 rounded-lg">
                                {['NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTRAL'].map(region => (
                                    <label key={region} className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                        <input
                                            type="checkbox"
                                            checked={formData.supportedRegions.includes(region)}
                                            onChange={(e) => {
                                                const checked = e.target.checked;
                                                setFormData(prev => ({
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
                        </div>
                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                            >
                                {isEditModalOpen ? 'Save Changes' : 'Create Account'}
                            </button>
                        </div>
                    </form>
                </SheetContent>
            </Sheet>
        </div>
    );
}
