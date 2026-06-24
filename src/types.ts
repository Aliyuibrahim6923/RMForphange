export type AppRole = 'Admin' | 'Facility Manager' | 'Teacher' | 'Store Manager';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  avatar: string;
  contact: string;
}

export interface FacilityIssue {
  id: string;
  title: string;
  description: string;
  location: string;
  priority: 'Low' | 'Medium' | 'High';
  category: 'door' | 'water' | 'toilet' | 'classroom' | 'electrical' | 'furniture' | 'other';
  image?: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  reportedBy: string;
  reportedByName: string;
  assignedTo?: string;
  assignedToName?: string;
  timestamp: string;
  repairHistory: Array<{
    status: 'Pending' | 'In Progress' | 'Completed';
    notes: string;
    updatedAt: string;
    updatedBy: string;
  }>;
}

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface TeacherNote {
  author: string;
  note: string;
  date: string;
}

export interface Orphan {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  guardianName: string;
  guardianContact: string;
  medicalRecord: string;
  classLevel: string;
  schoolPerformance: string;
  attendance: AttendanceRecord[];
  notes: TeacherNote[];
  assignedTeacherId?: string;
}

export interface InventoryHistory {
  action: 'add' | 'edit' | 'stock_in' | 'stock_out' | 'delete';
  quantityChanged: number;
  previousQuantity: number;
  currentQuantity: number;
  note: string;
  date: string;
  user: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minStockAlert: number;
  supplier: string;
  dateAdded: string;
  history: InventoryHistory[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId: string; // user ID, or 'group'
  content: string;
  timestamp: string;
  readBy: string[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'SSE' | 'DB';
  path: string;
  status?: number;
  payload?: string;
}
