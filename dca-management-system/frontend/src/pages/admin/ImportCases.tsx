import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import RippleLoader from '../../components/ui/RippleLoader';

interface CaseImportRow {
    Case_ID: string;
    Customer_ID: string;
    Customer_Name: string;
    Outstanding_Amount: number | string;
    Due_Date: string | number;
    SLA_Deadline: string | number;
    Region: string;
    Status?: string;
    rowNumber?: number;
    errors?: string[];
}

export default function ImportCases() {
    const [file, setFile] = useState<File | null>(null);
    const [previewData, setPreviewData] = useState<CaseImportRow[]>([]);
    const [errors, setErrors] = useState<CaseImportRow[]>([]);
    const [validRows, setValidRows] = useState<CaseImportRow[]>([]);
    const [isThinking, setIsThinking] = useState(false);
    const [activeTab, setActiveTab] = useState<'preview' | 'errors'>('preview');
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            parseExcel(selectedFile);
        }
    };

    const excelDateToJSDate = (serial: number | string) => {
        // If it's already a string like "2023-01-01", just return it
        if (typeof serial === 'string' && serial.includes('-')) return serial;

        // If numeric (Excel serial date)
        const num = Number(serial);
        if (isNaN(num)) return String(serial);

        const utc_days = Math.floor(num - 25569);
        const utc_value = utc_days * 86400;
        const date_info = new Date(utc_value * 1000);
        return date_info.toISOString().split('T')[0];
    };

    const parseExcel = (file: File) => {
        setIsThinking(true);
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json<CaseImportRow>(sheet, { defval: "" });

            // Pre-process dates and normalize region
            const processedData = jsonData.map(row => ({
                ...row,
                Due_Date: row.Due_Date ? excelDateToJSDate(row.Due_Date) : row.Due_Date,
                SLA_Deadline: row.SLA_Deadline ? excelDateToJSDate(row.SLA_Deadline) : row.SLA_Deadline,
                Region: row.Region ? row.Region.trim().toUpperCase() : row.Region
            }));

            validateData(processedData);
            setIsThinking(false);
        };
        reader.readAsBinaryString(file);
    };

    const validateData = (data: CaseImportRow[]) => {
        const valid: CaseImportRow[] = [];
        const invalid: CaseImportRow[] = [];
        const VALID_REGIONS = ['NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTRAL'];

        // 1. Header/Structure Check (Implicit by checking first row keys, but XLSX utils handles basic mapping)
        // We'll rely on row-level checks to catch missing columns effectively.

        data.forEach((row, index) => {
            const rowErrors: string[] = [];
            const rowNum = index + 2; // +2 for header row and 0-index

            // Required Fields
            if (!row.Case_ID) rowErrors.push("Missing Case_ID");
            if (!row.Customer_ID) rowErrors.push("Missing Customer_ID");
            if (!row.Customer_Name) rowErrors.push("Missing Customer_Name");
            if (!row.Outstanding_Amount) rowErrors.push("Missing Amount");

            // Numeric Check
            if (row.Outstanding_Amount && isNaN(Number(row.Outstanding_Amount))) rowErrors.push("Amount must be numeric");
            if (Number(row.Outstanding_Amount) <= 0) rowErrors.push("Amount must be > 0");

            // Date Checks
            if (!row.Due_Date) rowErrors.push("Missing Due_Date");
            if (!row.SLA_Deadline) rowErrors.push("Missing SLA_Deadline");

            // Region Check (Strict Enum)
            if (!row.Region) {
                rowErrors.push("Missing Region");
            } else if (!VALID_REGIONS.includes(row.Region)) {
                rowErrors.push(`Invalid Region (Must be: ${VALID_REGIONS.join(', ')})`);
            }

            const processedRow = { ...row, rowNumber: rowNum, errors: rowErrors };

            if (rowErrors.length > 0) {
                invalid.push(processedRow);
            } else {
                valid.push(processedRow);
            }
        });

        // Prevent import if NO data
        if (data.length === 0) {
            alert("File appears empty or parsing failed.");
            return;
        }

        setPreviewData(data);
        setValidRows(valid);
        setErrors(invalid);
        if (invalid.length > 0) setActiveTab('errors');
    };

    const handleImport = async () => {
        if (validRows.length === 0) return;
        setIsThinking(true);

        try {
            // Send only valid rows to backend
            await api.post('/cases/import', { cases: validRows });
            setUploadSuccess(true);
            setFile(null);
            setPreviewData([]);
            setValidRows([]);
            setErrors([]);
        } catch (error) {
            console.error(error);
            alert("Failed to import cases. Check server logs.");
        } finally {
            setIsThinking(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Import Cases</h1>
                    <p className="text-slate-500 text-sm mt-1">Bulk upload cases from Excel template.</p>
                </div>
                <button
                    onClick={() => {
                        // Create sample data
                        const ws = XLSX.utils.json_to_sheet([{
                            Case_ID: "CASE-001",
                            Customer_ID: "CUST-100",
                            Customer_Name: "John Doe",
                            Outstanding_Amount: 1500.50,
                            Due_Date: "2026-05-20",
                            SLA_Deadline: "2026-06-01",
                            Region: "North",
                            Status: "OPEN"
                        }]);
                        const wb = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(wb, ws, "Template");
                        XLSX.writeFile(wb, "Case_Import_Template.xlsx");
                    }}
                    className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                >
                    <Download className="w-4 h-4 mr-2" />
                    Download Template
                </button>
            </div>

            {/* Upload Area */}
            {!previewData.length && !uploadSuccess && (
                <div
                    className="border-2 border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".xlsx, .xls"
                        className="hidden"
                    />
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-4">
                        <FileSpreadsheet className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Click to upload Excel file</h3>
                    <p className="text-slate-500 mt-2 text-sm">Supports .xlsx and .xls formats</p>
                </div>
            )}

            {/* Success State */}
            {uploadSuccess && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-emerald-50 border border-emerald-100 rounded-xl p-8 text-center"
                >
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-emerald-900">Import Successful!</h3>
                    <p className="text-emerald-700 mt-2">Cases have been added to the database.</p>
                    <button
                        onClick={() => setUploadSuccess(false)}
                        className="mt-6 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                        Upload Another File
                    </button>
                </motion.div>
            )}

            {/* Preview Area */}
            {previewData.length > 0 && !uploadSuccess && (
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between bg-slate-50">
                        <div className="flex gap-4">
                            <button
                                onClick={() => setActiveTab('preview')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'preview'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                Valid Rows ({validRows.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('errors')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'errors'
                                    ? 'bg-red-50 text-red-700 shadow-sm border border-red-100'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                Errors ({errors.length})
                                {errors.length > 0 && <AlertCircle className="w-4 h-4 text-red-500" />}
                            </button>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {
                                    setFile(null);
                                    setPreviewData([]);
                                    setErrors([]);
                                    setValidRows([]);
                                }}
                                className="px-4 py-2 text-slate-500 hover:text-slate-700 text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleImport}
                                disabled={validRows.length === 0 || errors.length > 0 || isThinking}
                                className="flex items-center bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isThinking ? 'Importing...' : 'Confirm Import'}
                            </button>
                        </div>
                    </div>

                    <div className="max-h-[500px] overflow-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0 z-10 shadow-sm">
                                <tr>
                                    <th className="px-6 py-3">Row</th>
                                    <th className="px-6 py-3">Case ID</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Due Date</th>
                                    {activeTab === 'errors' && <th className="px-6 py-3 text-red-600">Issues</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {(activeTab === 'preview' ? validRows : errors).map((row, idx) => (
                                    <tr key={idx} className={activeTab === 'errors' ? 'bg-red-50/30' : ''}>
                                        <td className="px-6 py-3 text-slate-500 font-mono">#{row.rowNumber}</td>
                                        <td className="px-6 py-3 font-medium">{row.Case_ID}</td>
                                        <td className="px-6 py-3">{row.Customer_Name}</td>
                                        <td className="px-6 py-3">${Number(row.Outstanding_Amount).toLocaleString()}</td>
                                        <td className="px-6 py-3">{row.Due_Date}</td>
                                        {activeTab === 'errors' && (
                                            <td className="px-6 py-3 text-red-600 font-medium">
                                                {row.errors?.join(', ')}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {(activeTab === 'preview' ? validRows : errors).length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                            {activeTab === 'preview' ? 'No valid rows found.' : 'No errors found! Good to go.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
