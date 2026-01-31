import React, { useEffect, useState } from 'react';
import { dbService } from '../services/db';
import { Employee } from '../types';
import { Plus, Edit2, Trash2, Search, User, Mail, Briefcase, Building2 } from 'lucide-react';
import Modal from './Modal';

const EmployeeView: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    // Form state
    const [formData, setFormData] = useState<Omit<Employee, 'id'>>({
        firstName: '',
        lastName: '',
        email: '',
        department: '',
        position: '',
        joinDate: new Date().toISOString().split('T')[0]
    });

    const fetchEmployees = async () => {
        const data = await dbService.getAllEmployees();
        setEmployees(data);
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleOpenAdd = () => {
        setEditingEmployee(null);
        setFormData({
            firstName: '',
            lastName: '',
            email: '',
            department: '',
            position: '',
            joinDate: new Date().toISOString().split('T')[0]
        });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setFormData({
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            department: employee.department,
            position: employee.position,
            joinDate: employee.joinDate
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this employee? This will also delete their attendance records.')) {
            await dbService.deleteEmployee(id);
            fetchEmployees();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editingEmployee) {
            await dbService.updateEmployee({ ...formData, id: editingEmployee.id });
        } else {
            await dbService.addEmployee(formData);
        }
        setIsModalOpen(false);
        fetchEmployees();
    };

    const filteredEmployees = employees.filter(emp =>
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search employees..."
                        className="input-field pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center">
                    <Plus className="w-5 h-5" />
                    <span>Add Employee</span>
                </button>
            </div>

            {/* Employee Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEmployees.map((emp) => (
                    <div key={emp.id} className="card group hover:border-indigo-200 transition-colors">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <User className="w-6 h-6" />
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleOpenEdit(emp)}
                                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(emp.id!)}
                                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-red-600 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 mb-1">
                                {emp.firstName} {emp.lastName}
                            </h3>
                            <p className="text-sm text-slate-500 flex items-center gap-2 mb-4">
                                <Building2 className="w-4 h-4 text-slate-400" />
                                {emp.department} • {emp.position}
                            </p>

                            <div className="space-y-2 pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    {emp.email}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Briefcase className="w-4 h-4 text-slate-400" />
                                    Joined {new Date(emp.joinDate).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredEmployees.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 italic bg-white rounded-xl border-2 border-dashed border-slate-200">
                        No employees found.
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">First Name</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">Last Name</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Email Address</label>
                        <input
                            required
                            type="email"
                            className="input-field"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">Department</label>
                            <input
                                required
                                type="text"
                                placeholder="e.g. IT, HR, Sales"
                                className="input-field"
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">Position</label>
                            <input
                                required
                                type="text"
                                placeholder="e.g. Developer"
                                className="input-field"
                                value={formData.position}
                                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Join Date</label>
                        <input
                            required
                            type="date"
                            className="input-field"
                            value={formData.joinDate}
                            onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary flex-1">
                            {editingEmployee ? 'Save Changes' : 'Create Employee'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default EmployeeView;
