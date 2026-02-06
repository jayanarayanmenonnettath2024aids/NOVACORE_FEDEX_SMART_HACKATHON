import { useState, useEffect } from 'react';
import api from '../lib/api';
import { User, Check, Star, TrendingUp, MapPin, AlertTriangle, Info } from 'lucide-react';
import RippleLoader from './ui/RippleLoader';

interface Recommendation {
    agentId: string;
    agentName: string;
    score: number;
    region: string;
    details: {
        successRate: string;
        avgRecovery: string;
        regionMatch: boolean;
        slaBreaches: number;
    };
}

interface AgentRecommendationListProps {
    caseId: string;
    currentAgentId?: string;
    onSelectAgent: (agentId: string, agentName: string) => void;
}

export default function AgentRecommendationList({ caseId, currentAgentId, onSelectAgent }: AgentRecommendationListProps) {
    const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState<string | null>(currentAgentId || null);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await api.get(`/manager/agents/recommendations/${caseId}`);
                setRecommendations(res.data);
            } catch (error) {
                console.error("Failed to load recommendations", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendations();
    }, [caseId, currentAgentId]);

    const handleSelect = (agent: Recommendation) => {
        setSelectedId(agent.agentId);
        onSelectAgent(agent.agentId, agent.agentName);
    };

    if (loading) return <div className="p-8 flex justify-center"><RippleLoader size={40} icon={<User />} /></div>;

    if (recommendations.length === 0) return <div className="text-center p-4 text-slate-500">No active agents found.</div>;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    AI-Recommended Agents
                </h3>
                <div className="group relative">
                    <Info className="w-4 h-4 text-slate-400 cursor-help" />
                    <div className="absolute right-0 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none mb-2 bottom-full">
                        <p className="font-semibold mb-1">Confidence Score Factors:</p>
                        <ul className="list-disc pl-4 space-y-1 text-slate-300">
                            <li>Result Success Rate (40%)</li>
                            <li>Recovery Performance (30%)</li>
                            <li>Region Alignment (20%)</li>
                            <li>SLA Compliance History (-Penalty)</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {recommendations.map((agent, index) => {
                    const isTopPick = index === 0;
                    const isSelected = selectedId === agent.agentId;

                    return (
                        <div
                            key={agent.agentId}
                            onClick={() => handleSelect(agent)}
                            className={`
                                relative p-4 rounded-xl border transition-all cursor-pointer group
                                ${isSelected
                                    ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                                    : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                                }
                            `}
                        >
                            {isTopPick && (
                                <div className="absolute -top-2.5 right-4 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-white" /> BEST MATCH
                                </div>
                            )}

                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-4">
                                    <div className={`
                                        w-16 h-16 rounded-full flex flex-col items-center justify-center font-bold text-lg shadow-sm
                                        ${isTopPick ? 'bg-indigo-600 text-white ring-4 ring-indigo-50' : 'bg-slate-100 text-slate-600'}
                                    `}>
                                        <span>{agent.score}%</span>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-slate-900">{agent.agentName}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-slate-500 flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-full">
                                                <MapPin className="w-3 h-3" /> {agent.region}
                                            </span>
                                            {agent.details.regionMatch && (
                                                <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                                    Region Match
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs font-medium text-indigo-600 mt-1.5">Confidence Score</p>
                                    </div>
                                </div>
                                {isSelected && <div className="bg-indigo-600 rounded-full p-1"><Check className="w-4 h-4 text-white" /></div>}
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100/50">
                                <div className="text-center">
                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Success Rate</p>
                                    <p className="text-sm font-semibold text-slate-700">{agent.details.successRate}</p>
                                </div>
                                <div className="text-center border-l border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Avg Recovered</p>
                                    <p className="text-sm font-semibold text-emerald-600">{agent.details.avgRecovery}</p>
                                </div>
                                <div className="text-center border-l border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">SLA Breaches</p>
                                    <p className={`text-sm font-semibold ${agent.details.slaBreaches > 0 ? 'text-red-600' : 'text-slate-700'}`}>
                                        {agent.details.slaBreaches}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
