import React, { useEffect, useState } from 'react';
import { dbService } from '../services/db';
import { Employee, AttendanceWithEmployee, AttendanceStatus } from '../types';
import { FileDown, Filter, Search, Calendar, Building2, User } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ReportView: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [records, setRecords] = useState<AttendanceWithEmployee[]>([]);
    const [loading, setLoading] = useState(false);

    // Filter states
    const [filters, setFilters] = useState({
        employeeId: '',
        department: '',
        date: '',
        month: '',
        year: ''
    });

    useEffect(() => {
        const loadEmps = async () => {
            const data = await dbService.getAllEmployees();
            setEmployees(data);
        };
        loadEmps();
    }, []);

    const handleSearch = async () => {
        setLoading(true);
        const results = await dbService.getAttendanceReport({
            employeeId: filters.employeeId ? parseInt(filters.employeeId) : undefined,
            department: filters.department || undefined,
            date: filters.date || undefined,
            month: filters.month || undefined,
            year: filters.year || undefined
        });
        setRecords(results as AttendanceWithEmployee[]);
        setLoading(false);
    };

    const exportPDF = () => {
        const doc = new jsPDF() as any;

        // Header
        doc.setFontSize(22);
        doc.setTextColor(99, 102, 241); // indigo-600
        doc.text('Attendance Report', 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${format(new Date(), 'PPP p')}`, 14, 30);

        // Filters summary
        doc.setFontSize(12);
        doc.setTextColor(0);
        let yPos = 40;
        if (filters.department) doc.text(`Department: ${filters.department}`, 14, yPos); yPos += 6;
        if (filters.date) doc.text(`Date: ${filters.date}`, 14, yPos); yPos += 6;
        if (filters.month) doc.text(`Month: ${filters.month}`, 14, yPos); yPos += 6;

        const tableData = records.map(r => [
            `${r.employee.firstName} ${r.employee.lastName}`,
            r.employee.department,
            format(new Date(r.date), 'dd/MM/yyyy'),
            r.status.toUpperCase(),
            r.note || '-'
        ]);

        autoTable(doc, {
            startY: yPos + 4,
            head: [['Employee', 'Department', 'Date', 'Status', 'Note']],
            body: tableData,
            headStyles: { fillColor: [99, 102, 241] },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            margin: { top: 30 }
        });

        doc.save(`Attendance_Report_${format(new Date(), 'yyyy-MM-dd_HHmm')}.pdf`);
    };

    const statusColors: Record<AttendanceStatus, string> = {
        present: 'bg-emerald-100 text-emerald-700',
        absent: 'bg-rose-100 text-rose-700',
        late: 'bg-amber-100 text-amber-700',
        excused: 'bg-blue-100 text-blue-700'
    };

    const departments = Array.from(new Set(employees.map(e => e.department)));

    return (
        <div className="space-y-6">
            {/* Filters Card */}
            <div className="card p-6">
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                    <Filter className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg font-bold text-slate-900">Report Filters</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> Department
                        </label>
                        <select
                            className="input-field"
                            value={filters.department}
                            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                        >
                            <option value="">All Departments</option>
                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                            <User className="w-3 h-3" /> Employee
                        </label>
                        <select
                            className="input-field"
                            value={filters.employeeId}
                            onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
                        >
                            <option value="">All Employees</option>
                            {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Specific Date
                        </label>
                        <input
                            type="date"
                            className="input-field"
                            value={filters.date}
                            onChange={(e) => setFilters({ ...filters, date: e.target.value, month: '', year: '' })}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Month
                        </label>
                        <input
                            type="month"
                            className="input-field"
                            value={filters.month}
                            onChange={(e) => setFilters({ ...filters, month: e.target.value, date: '', year: '' })}
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={() => setFilters({ employeeId: '', department: '', date: '', month: '', year: '' })}
                        className="btn-secondary"
                    >
                        Clear Filters
                    </button>
                    <button onClick={handleSearch} className="btn-primary flex items-center gap-2">
                        <Search className="w-4 h-4" /> Generate Report
                    </button>
                </div>
            </div>

            {/* Results Section */}
            {records.length > 0 && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-900">{records.length} Records Found</h3>
                        <button onClick={exportPDF} className="btn-secondary flex items-center gap-2 text-indigo-600 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50">
                            <FileDown className="w-4 h-4" /> Export PDF
                        </button>
                    </div>

                    <div className="card overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Employee</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Department</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {records.map((r, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-900">{r.employee.firstName} {r.employee.lastName}</td>
                                        <td className="px-6 py-4 text-slate-600 text-sm">{r.employee.department}</td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">{format(new Date(r.date), 'MMM dd, yyyy')}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[r.status]}`}>
                                                {r.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-xs italic">{r.note || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {!loading && records.length === 0 && (
                <div className="card p-12 text-center text-slate-400">
                    No records found. Adjust your filters and click "Generate Report".
                </div>
            )}

            {loading && <div className="text-center py-12 text-slate-500">Processing report...</div>}
        </div>
    );
};

export default ReportView;
