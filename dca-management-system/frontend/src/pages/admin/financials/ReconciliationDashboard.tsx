import { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import RippleLoader from '../../../components/ui/RippleLoader';
import { FileText, Download, Calculator } from 'lucide-react';

export default function ReconciliationDashboard() {
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState<any | null>(null);
    const [dcas, setDcas] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        dcaCode: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });

    useEffect(() => {
        const fetchDCAs = async () => {
            try {
                const data = await adminService.getAllDCAs();
                setDcas(data);
                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, dcaCode: data[0].code }));
                }
            } catch (error) {
                console.error("Failed to load DCAs", error);
            }
        };
        fetchDCAs();
    }, []);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await adminService.generateReconciliationReport(formData.dcaCode, Number(formData.month), Number(formData.year));
            setReport(data);
        } catch (error) {
            alert('Failed to generate report. Ensure DCA Code is valid.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Reconciliation & Commission</h1>

            {/* Generator Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-indigo-600" />
                    Generate Monthly Report
                </h2>
                <form onSubmit={handleGenerate} className="flex flex-wrap gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">DCA Name</label>
                        <select
                            required
                            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none w-64"
                            value={formData.dcaCode}
                            onChange={e => setFormData({ ...formData, dcaCode: e.target.value })}
                        >
                            <option value="" disabled>Select DCA</option>
                            {dcas.map(dca => (
                                <option key={dca._id} value={dca.code}>
                                    {dca.name} ({dca.code})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Month</label>
                        <select
                            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={formData.month}
                            onChange={e => setFormData({ ...formData, month: Number(e.target.value) })}
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('default', { month: 'long' })}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                        <input
                            type="number"
                            required
                            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none w-24"
                            value={formData.year}
                            onChange={e => setFormData({ ...formData, year: Number(e.target.value) })}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !formData.dcaCode}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Generating...' : 'Generate Review'}
                    </button>
                </form>
            </div>

            {/* Report View */}
            {report && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-fade-in">
                    <div className="bg-slate-50 border-b border-slate-200 p-6 flex justify-between items-center">
                        <div>
                            <div className="text-sm text-slate-500 uppercase tracking-wide font-semibold">Reconciliation Report</div>
                            <h2 className="text-2xl font-bold text-slate-900 mt-1">{report.reportId}</h2>
                        </div>
                        <div className="flex gap-2">
                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-bold">
                                {report.status}
                            </span>
                        </div>
                    </div>

                    <div className="p-6 grid md:grid-cols-3 gap-6">
                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                            <div className="text-indigo-600 text-sm font-medium mb-1">Total Collected</div>
                            <div className="text-3xl font-bold text-indigo-900">${report.financials.totalCollected.toLocaleString()}</div>
                            <div className="text-xs text-indigo-500 mt-1">Verified Payments</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-slate-200">
                            <div className="text-slate-500 text-sm font-medium mb-1">Commission Rate</div>
                            <div className="text-3xl font-bold text-slate-900">{report.financials.commissionRate}%</div>
                        </div>
                        <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                            <div className="text-emerald-600 text-sm font-medium mb-1">Net Payable to DCA</div>
                            <div className="text-3xl font-bold text-emerald-900">${report.financials.netPayable.toLocaleString()}</div>
                            <div className="text-xs text-emerald-500 mt-1">Commission Only</div>
                        </div>
                    </div>

                    <div className="border-t border-slate-200">
                        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-500">
                            Payment Details
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="text-slate-500 bg-white">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Date</th>
                                    <th className="px-6 py-3 font-medium">Case ID</th>
                                    <th className="px-6 py-3 font-medium">Customer</th>
                                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                                    <th className="px-6 py-3 font-medium text-right">Commission</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {report.paymentDetails.map((p: any, i: number) => (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="px-6 py-3">{new Date(p.paymentDate).toLocaleDateString()}</td>
                                        <td className="px-6 py-3 font-mono text-slate-600">{p.caseId}</td>
                                        <td className="px-6 py-3">{p.customerName}</td>
                                        <td className="px-6 py-3 text-right font-medium">${p.amount}</td>
                                        <td className="px-6 py-3 text-right text-slate-500">${p.commission.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
