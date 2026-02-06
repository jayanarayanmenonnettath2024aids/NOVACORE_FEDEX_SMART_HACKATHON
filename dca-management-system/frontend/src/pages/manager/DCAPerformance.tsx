import { RecoveryChart } from "../../components/RecoveryChart";

export default function DCAPerformance() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">DCA Performance Overview</h1>
                    <p className="text-slate-500 text-sm mt-1">Agency-wide metrics and trends</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Overall Recovery Trend</h3>
                <div className="h-80">
                    <RecoveryChart />
                </div>
            </div>
        </div>
    );
}
