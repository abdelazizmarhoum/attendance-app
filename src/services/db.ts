import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Employee, AttendanceRecord } from '../types';

interface AttendanceDB extends DBSchema {
    employees: {
        key: number;
        value: Employee;
        indexes: { 'by-department': string };
    };
    attendance: {
        key: number;
        value: AttendanceRecord;
        indexes: {
            'by-date': string;
            'by-employee': number;
            'by-date-employee': [string, number];
        };
    };
}

const DB_NAME = 'attendance_system_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AttendanceDB>> | null = null;

const getDB = () => {
    if (!dbPromise) {
        dbPromise = openDB<AttendanceDB>(DB_NAME, DB_VERSION, {
            upgrade(db) {
                // Employees store
                const employeeStore = db.createObjectStore('employees', {
                    keyPath: 'id',
                    autoIncrement: true,
                });
                employeeStore.createIndex('by-department', 'department');

                // Attendance store
                const attendanceStore = db.createObjectStore('attendance', {
                    keyPath: 'id',
                    autoIncrement: true,
                });
                attendanceStore.createIndex('by-date', 'date');
                attendanceStore.createIndex('by-employee', 'employeeId');
                attendanceStore.createIndex('by-date-employee', ['date', 'employeeId']);
            },
        });
    }
    return dbPromise;
};

export const dbService = {
    // Employees
    async getAllEmployees() {
        const db = await getDB();
        return db.getAll('employees');
    },

    async getEmployee(id: number) {
        const db = await getDB();
        return db.get('employees', id);
    },

    async addEmployee(employee: Omit<Employee, 'id'>) {
        const db = await getDB();
        return db.add('employees', employee as Employee);
    },

    async updateEmployee(employee: Employee) {
        const db = await getDB();
        return db.put('employees', employee);
    },

    async deleteEmployee(id: number) {
        const db = await getDB();
        // Also delete attendance for this employee
        const tx = db.transaction(['attendance', 'employees'], 'readwrite');
        const attendanceStore = tx.objectStore('attendance');
        const employeeStore = tx.objectStore('employees');

        const index = attendanceStore.index('by-employee');
        let cursor = await index.openCursor(IDBKeyRange.only(id));
        while (cursor) {
            await cursor.delete();
            cursor = await cursor.continue();
        }

        await employeeStore.delete(id);
        await tx.done;
    },

    // Attendance
    async getAttendanceForDate(date: string) {
        const db = await getDB();
        return db.getAllFromIndex('attendance', 'by-date', date);
    },

    async saveAttendance(record: Omit<AttendanceRecord, 'id'>) {
        const db = await getDB();
        // Check if record already exists for this date and employee
        const existing = await db.getFromIndex('attendance', 'by-date-employee', [record.date, record.employeeId]);
        if (existing) {
            return db.put('attendance', { ...record, id: existing.id } as AttendanceRecord);
        }
        return db.add('attendance', record as AttendanceRecord);
    },

    async getAttendanceReport(filters: {
        employeeId?: number;
        date?: string;
        month?: string; // YYYY-MM
        year?: string; // YYYY
        department?: string;
    }) {
        const db = await getDB();
        let records = await db.getAll('attendance');
        const employees = await this.getAllEmployees();
        const employeeMap = new Map(employees.map(e => [e.id, e]));

        if (filters.employeeId) {
            records = records.filter(r => r.employeeId === filters.employeeId);
        }
        if (filters.date) {
            records = records.filter(r => r.date === filters.date);
        }
        if (filters.month) {
            records = records.filter(r => r.date.startsWith(filters.month!));
        }
        if (filters.year) {
            records = records.filter(r => r.date.startsWith(filters.year!));
        }
        if (filters.department) {
            records = records.filter(r => employeeMap.get(r.employeeId)?.department === filters.department);
        }

        return records.map(r => ({
            ...r,
            employee: employeeMap.get(r.employeeId)!
        }));
    }
};
