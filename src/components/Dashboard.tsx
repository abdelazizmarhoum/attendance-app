import React, { useEffect, useState } from 'react';
import { dbService } from '../services/db';
import { Users, CalendarCheck, FileText, UserPlus, ArrowRight, Activity } from 'lucide-react';
import { format } from 'date-fns';

interface Stats {
    totalEmployees: number;
    presentToday: number;
    absentToday: number;
    departments: number;
}

interface DashboardProps {
    onNavigate: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
    const [stats, setStats] = useState<Stats>({
        totalEmployees: 0,
        presentToday: 0,
        absentToday: 0,
        departments: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            const emps = await dbService.getAllEmployees();
            const today = format(new Date(), 'yyyy-MM-dd');
            const attendance = await dbService.getAttendanceForDate(today);

            const departments = new Set(emps.map(e => e.department));

            setStats({
                totalEmployees: emps.length,
                presentToday: attendance.filter(a => a.status === 'present').length,
                absentToday: attendance.filter(a => a.status === 'absent').length,
                departments: departments.size
            });
            setLoading(false);
        };
        loadStats();
    }, []);

    const metricCards = [
        { label: 'Total Employees', value: stats.totalEmployees, icon: Users, color: 'bg-blue-500', shadow: 'shadow-blue-200' },
        { label: "Today's Presence", value: stats.presentToday, icon: CalendarCheck, color: 'bg-emerald-500', shadow: 'shadow-emerald-200' },
        { label: "Today's Absence", value: stats.absentToday, icon: Activity, color: 'bg-rose-500', shadow: 'shadow-rose-200' },
        { label: 'Departments', value: stats.departments, icon: FileText, color: 'bg-indigo-500', shadow: 'shadow-indigo-200' },
    ];

    if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200">
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-center md:text-left">
                        <h2 className="text-3xl font-bold mb-2">Welcome Back, Admin!</h2>
                        <p className="text-indigo-100 opacity-90">Manage your company presence efficiently and generate reports with ease.</p>
                    </div>
                    <button
                        onClick={() => onNavigate('attendance')}
                        className="px-6 py-3 bg-white text-indigo-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-lg shadow-black/10"
                    >
                        Mark Today's Presence
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
                {/* Decorative Circles */}
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-64 h-64 bg-indigo-400/20 rounded-full blur-2xl pointer-events-none" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {metricCards.map((card, i) => (
                    <div key={i} className="card p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
                        <div className={`w-14 h-14 rounded-2xl ${card.color} flex items-center justify-center text-white shadow-lg ${card.shadow}`}>
                            <card.icon className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{card.label}</p>
                            <h3 className="text-2xl font-black text-slate-900">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Actions */}
                <div className="card p-8">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-indigo-600" />
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => onNavigate('employees')}
                            className="p-6 bg-slate-50 rounded-2xl hover:bg-indigo-50 border border-slate-100 hover:border-indigo-100 transition-all text-left flex flex-col gap-3 group"
                        >
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 shadow-sm border border-slate-100">
                                <UserPlus className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">Add New Employee</p>
                                <p className="text-xs text-slate-500">Create a new profile</p>
                            </div>
                        </button>
                        <button
                            onClick={() => onNavigate('reports')}
                            className="p-6 bg-slate-50 rounded-2xl hover:bg-indigo-50 border border-slate-100 hover:border-indigo-100 transition-all text-left flex flex-col gap-3 group"
                        >
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 shadow-sm border border-slate-100">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">Generate Report</p>
                                <p className="text-xs text-slate-500">Export attendance PDF</p>
                            </div>
                        </button>
                    </div>
                </div>

                {/* System Info */}
                <div className="card p-8 bg-slate-900 text-white border-none shadow-xl shadow-slate-200">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-400" />
                        Database Status
                    </h3>
                    <div className="space-y-6">
                        <div className="flex justify-between items-center pb-4 border-b border-white/10">
                            <span className="text-slate-400">Storage Engine</span>
                            <span className="font-mono text-indigo-400 font-bold">IndexedDB (Local)</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-white/10">
                            <span className="text-slate-400">Active Database</span>
                            <span className="text-indigo-200">attendance_system_db</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Reliability</span>
                            <div className="flex items-center gap-2 text-emerald-400">
                                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                High Availability
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
