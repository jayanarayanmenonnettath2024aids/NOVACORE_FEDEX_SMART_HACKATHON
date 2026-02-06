import { useEffect, useState } from "react";
import { RecoveryChart } from "../../components/RecoveryChart";
import { DCAPerformanceChart } from "../../components/DCAPerformanceChart";
import { Briefcase, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { adminService } from "../../services/adminService";
import RippleLoader from "../../components/ui/RippleLoader";

export default function AdminDashboard() {
    const [kpis, setKpis] = useState({
        totalCases: 0,
        activeCases: 0,
        closedCases: 0,
        slaBreached: 0,
        recoveryRate: 0
    });
    const [chartsData, setChartsData] = useState<{
        recoveryTrend: { name: string; value: number }[];
        dcaPerformance: any[];
    }>({ recoveryTrend: [], dcaPerformance: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [kpiData, analyticsData] = await Promise.all([
                    adminService.getKPIs(),
                    adminService.getAnalytics()
                ]);

                setKpis(kpiData);

                // Transform recovery trend data for chart
                const formattedTrend = analyticsData.recoveryTrend.map((item: any) => ({
                    name: item._id,
                    value: item.amount
                }));

                setChartsData({
                    recoveryTrend: formattedTrend,
                    dcaPerformance: analyticsData.dcaPerformance
                });
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="p-6 flex justify-center"><RippleLoader size={200} icon={<span className="text-xl font-bold">Admin</span>} logoColor="#4f46e5" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                <div className="flex space-x-2">
                    <select className="bg-white border border-slate-200 text-sm rounded-lg px-3 py-2 text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 shadow-sm">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                        <option>This Quarter</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    {
                        label: 'Total Cases',
                        value: kpis.totalCases,
                        icon: <Briefcase className="w-6 h-6 text-white" />,
                        bg: "bg-gradient-to-br from-indigo-500 to-indigo-600",
                        shadow: "shadow-indigo-200"
                    },
                    {
                        label: 'Completed',
                        value: kpis.closedCases,
                        icon: <CheckCircle className="w-6 h-6 text-white" />,
                        bg: "bg-gradient-to-br from-emerald-500 to-emerald-600",
                        shadow: "shadow-emerald-200"
                    },
                    {
                        label: 'Pending',
                        value: kpis.activeCases,
                        icon: <Clock className="w-6 h-6 text-white" />,
                        bg: "bg-gradient-to-br from-amber-400 to-amber-500",
                        shadow: "shadow-amber-200"
                    },
                    {
                        label: 'SLA Breached',
                        value: kpis.slaBreached,
                        icon: <AlertTriangle className="w-6 h-6 text-white" />,
                        bg: "bg-gradient-to-br from-red-500 to-red-600",
                        shadow: "shadow-red-200"
                    },
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                        <div className="flex justify-between items-start z-10 relative">
                            <div>
                                <p className="text-slate-500 text-sm font-semibold tracking-wide uppercase">{stat.label}</p>
                                <p className="text-3xl font-bold mt-2 text-slate-800">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-xl ${stat.bg} shadow-md group-hover:scale-110 transition-transform duration-300`}>
                                {stat.icon}
                            </div>
                        </div>
                        {/* Decorative background element */}
                        <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-10 ${stat.bg} group-hover:scale-125 transition-transform duration-500`} />
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 h-80 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Recovery Trend (Last 30 Days)</h3>
                    <div className="h-full pt-2">
                        <RecoveryChart data={chartsData.recoveryTrend} />
                    </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-6 h-80 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">DCA Performance</h3>
                    <div className="h-full pt-2">
                        <DCAPerformanceChart data={chartsData.dcaPerformance} />
                    </div>
                </div>
            </div>
        </div>
    );
}
