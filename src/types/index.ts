export interface Employee {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  joinDate: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id?: number;
  employeeId: number;
  date: string; // ISO string YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceWithEmployee extends AttendanceRecord {
  employee: Employee;
}
