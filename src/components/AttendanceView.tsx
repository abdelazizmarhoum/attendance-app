import React, { useEffect, useState } from 'react';
import { dbService } from '../services/db';
import { Employee, AttendanceRecord, AttendanceStatus } from '../types';
import { CheckCircle2, XCircle, Clock, Info, Save, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const AttendanceView: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [attendance, setAttendance] = useState<Record<number, { status: AttendanceStatus, note: string }>>({});
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            const emps = await dbService.getAllEmployees();
            setEmployees(emps);

            const records = await dbService.getAttendanceForDate(selectedDate);
            const initialAttendance: Record<number, { status: AttendanceStatus, note: string }> = {};

            // Map existing records
            records.forEach(r => {
                initialAttendance[r.employeeId] = { status: r.status, note: r.note || '' };
            });

            // Fill in defaults for missing
            emps.forEach(e => {
                if (!initialAttendance[e.id!]) {
                    initialAttendance[e.id!] = { status: 'present', note: '' };
                }
            });

            setAttendance(initialAttendance);
            setLoading(false);
        };
        init();
    }, [selectedDate]);

    const handleStatusChange = (userId: number, status: AttendanceStatus) => {
        setAttendance(prev => ({
            ...prev,
            [userId]: { ...prev[userId], status }
        }));
    };

    const handleNoteChange = (userId: number, note: string) => {
        setAttendance(prev => ({
            ...prev,
            [userId]: { ...prev[userId], note }
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const promises = Object.entries(attendance).map(([id, data]) =>
                dbService.saveAttendance({
                    employeeId: parseInt(id),
                    date: selectedDate,
                    status: data.status,
                    note: data.note
                })
            );
            await Promise.all(promises);
            alert('Attendance saved successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to save attendance.');
        } finally {
            setIsSaving(false);
        }
    };

    const statusConfig: Record<AttendanceStatus, { icon: any, color: string, bg: string, label: string }> = {
        present: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Present' },
        absent: { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50', label: 'Absent' },
        late: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Late' },
        excused: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Excused' }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading employees...</div>;

    return (
        <div className="space-y-6">
            {/* Header Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Mark Attendance</h2>
                        <p className="text-sm text-slate-500">Select date to view or mark attendance</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <input
                        type="date"
                        className="input-field max-w-[200px]"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="btn-primary flex items-center gap-2 px-6"
                    >
                        <Save className="w-4 h-4" />
                        <span>{isSaving ? 'Saving...' : 'Save All'}</span>
                    </button>
                </div>
            </div>

            {/* Attendance List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Note</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {employees.map((emp) => {
                                const data = attendance[emp.id!] || { status: 'present', note: '' };
                                const Config = statusConfig[data.status];

                                return (
                                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200 shadow-sm text-sm">
                                                    {emp.firstName[0]}{emp.lastName[0]}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{emp.firstName} {emp.lastName}</p>
                                                    <p className="text-xs text-slate-500">{emp.department} • {emp.position}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                                                {(Object.keys(statusConfig) as AttendanceStatus[]).map((status) => {
                                                    const S = statusConfig[status];
                                                    const isActive = data.status === status;
                                                    return (
                                                        <button
                                                            key={status}
                                                            onClick={() => handleStatusChange(emp.id!, status)}
                                                            className={`p-2 rounded-lg transition-all flex items-center gap-2 ${isActive
                                                                    ? `${S.bg} ${S.color} shadow-sm ring-1 ring-black/5`
                                                                    : 'text-slate-400 hover:text-slate-600'
                                                                }`}
                                                            title={S.label}
                                                        >
                                                            <S.icon className="w-4 h-4" />
                                                            <span className={`text-xs font-bold ${isActive ? 'block' : 'hidden md:hidden'}`}>
                                                                {S.label}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="text"
                                                placeholder="Add a remark..."
                                                className="bg-transparent border-b border-slate-200 focus:border-indigo-500 focus:outline-none text-sm w-full py-1 text-slate-600 placeholder:text-slate-300 transition-colors"
                                                value={data.note}
                                                onChange={(e) => handleNoteChange(emp.id!, e.target.value)}
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                            {employees.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">
                                        No employees found. Please add employees first.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AttendanceView;
