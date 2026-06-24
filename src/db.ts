import fs from 'fs';
import path from 'path';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Facility Manager' | 'Teacher' | 'Store Manager';
  avatar: string;
  contact: string;
  passwordHash: string;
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

export interface DBState {
  users: User[];
  issues: FacilityIssue[];
  orphans: Orphan[];
  inventory: InventoryItem[];
  messages: Message[];
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data-store.json');

// Predefined profiles avatar URLs
const AVATARS = {
  admin: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
  manager: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
  teacher: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
  store: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
};

// Initial Seed Data
const defaultState: DBState = {
  users: [
    {
      id: 'usr_admin',
      name: 'Sarah Jenkins',
      email: 'admin@school.org',
      role: 'Admin',
      avatar: AVATARS.admin,
      contact: '+1 (555) 019-2831',
      passwordHash: 'admin123', // Clean plain hash for demo ease
    },
    {
      id: 'usr_manager',
      name: 'Marcus Brody',
      email: 'manager@school.org',
      role: 'Facility Manager',
      avatar: AVATARS.manager,
      contact: '+1 (555) 014-9874',
      passwordHash: 'manager123',
    },
    {
      id: 'usr_teacher',
      name: 'Elena Rostova',
      email: 'teacher@school.org',
      role: 'Teacher',
      avatar: AVATARS.teacher,
      contact: '+1 (555) 012-4432',
      passwordHash: 'teacher123',
    },
    {
      id: 'usr_store',
      name: 'John Fletcher',
      email: 'store@school.org',
      role: 'Store Manager',
      avatar: AVATARS.store,
      contact: '+1 (555) 011-3990',
      passwordHash: 'store123',
    },
  ],
  issues: [
    {
      id: 'iss_1',
      title: 'Water pipe leak in Dormitory B toilet',
      description: 'The main incoming water connection behind the second toilet stall has a hairline fracture and is spraying water, causing flooding in the hallway.',
      location: 'Dormitory B, 1st Floor Washroom',
      priority: 'High',
      category: 'water',
      status: 'Pending',
      reportedBy: 'usr_teacher',
      reportedByName: 'Elena Rostova',
      timestamp: '2026-06-23T09:30:00Z',
      repairHistory: [
        {
          status: 'Pending',
          notes: 'Reported by Teacher. Shut off main valve for now to stop active flooding.',
          updatedAt: '2026-06-23T09:30:00Z',
          updatedBy: 'Elena Rostova',
        },
      ],
    },
    {
      id: 'iss_2',
      title: 'Broken fluorescent bulb in Classroom 4',
      description: 'Two bulbs out of four are flickering constantly and failing to turn on, making it hard for children to read the blackboard in the evenings.',
      location: 'Main Academic Block, Classroom 4',
      priority: 'Medium',
      category: 'electrical',
      status: 'In Progress',
      reportedBy: 'usr_teacher',
      reportedByName: 'Elena Rostova',
      assignedTo: 'usr_manager',
      assignedToName: 'Marcus Brody',
      timestamp: '2026-06-22T14:15:00Z',
      repairHistory: [
        {
          status: 'Pending',
          notes: 'Reported by Teacher.',
          updatedAt: '2026-06-22T14:15:00Z',
          updatedBy: 'Elena Rostova',
        },
        {
          status: 'In Progress',
          notes: 'Marcus Brody assigned to fix. Requisitioned 2x 40W tubes from inventory.',
          updatedAt: '2026-06-23T08:00:00Z',
          updatedBy: 'Marcus Brody',
        },
      ],
    },
    {
      id: 'iss_3',
      title: 'Front door lock broken on Store Room',
      description: 'The deadbolt key mechanism is jammed and won\'t rotate. Currently secured temporarily with a heavy padlock, needs immediate hardware replacement.',
      location: 'Administrative Block, Ground Floor',
      priority: 'High',
      category: 'door',
      status: 'Completed',
      reportedBy: 'usr_store',
      reportedByName: 'John Fletcher',
      assignedTo: 'usr_manager',
      assignedToName: 'Marcus Brody',
      timestamp: '2026-06-20T10:00:00Z',
      repairHistory: [
        {
          status: 'Pending',
          notes: 'Reported by Store Manager. Urgent for secure inventory storage.',
          updatedAt: '2026-06-20T10:00:00Z',
          updatedBy: 'John Fletcher',
        },
        {
          status: 'In Progress',
          notes: 'Inspected lock cylinder, requires complete cylinder replacement.',
          updatedAt: '2026-06-20T11:30:00Z',
          updatedBy: 'Marcus Brody',
        },
        {
          status: 'Completed',
          notes: 'Installed brand-new brass deadbolt set. Distributed 3 sets of keys to Store Manager and Admin.',
          updatedAt: '2026-06-21T13:00:00Z',
          updatedBy: 'Marcus Brody',
        },
      ],
    },
  ],
  orphans: [
    {
      id: 'ch_1',
      name: 'Daniel Mwangi',
      age: 9,
      gender: 'Male',
      guardianName: 'Amani Foundation (Sponsor)',
      guardianContact: '+254 712 345678',
      medicalRecord: 'Mild seasonal asthma. Inhaler stored in dispensary. No known drug allergies.',
      classLevel: 'Primary Grade 3',
      schoolPerformance: 'Excellent in mathematics (92%) and science. Improving in reading comprehension. Active participant in school soccer team.',
      attendance: [
        { date: '2026-06-22', status: 'Present' },
        { date: '2026-06-23', status: 'Present' },
        { date: '2026-06-24', status: 'Present' },
      ],
      notes: [
        {
          author: 'Elena Rostova',
          note: 'Daniel did remarkably well in today\'s mental math challenge. He is a natural leader in group exercises.',
          date: '2026-06-23T12:00:00Z',
        },
        {
          author: 'Elena Rostova',
          note: 'Needed to remind Daniel to stay focused during silent reading, but overall very cooperative.',
          date: '2026-06-24T10:30:00Z',
        },
      ],
      assignedTeacherId: 'usr_teacher',
    },
    {
      id: 'ch_2',
      name: 'Grace Kiprop',
      age: 11,
      gender: 'Female',
      guardianName: 'Grace Care Circle (Sponsor)',
      guardianContact: '+254 722 987654',
      medicalRecord: 'Up to date with all childhood vaccines. Lactose intolerant, requires soy-milk alternatives.',
      classLevel: 'Primary Grade 5',
      schoolPerformance: 'Stellar academic achievements. Scored 95% in literature and English. Exceptional creative writing talent. Helps tutor younger peers.',
      attendance: [
        { date: '2026-06-22', status: 'Present' },
        { date: '2026-06-23', status: 'Absent' }, // Medical checkup
        { date: '2026-06-24', status: 'Present' },
      ],
      notes: [
        {
          author: 'Elena Rostova',
          note: 'Grace was absent yesterday for her annual dental and physical checkup. She quickly caught up on homework today.',
          date: '2026-06-24T15:00:00Z',
        },
      ],
      assignedTeacherId: 'usr_teacher',
    },
    {
      id: 'ch_3',
      name: 'Samuel Adebayo',
      age: 7,
      gender: 'Male',
      guardianName: 'Hope For Tomorrow NGO',
      guardianContact: '+234 803 111 2222',
      medicalRecord: 'Eczema flare-ups on elbows. Prescribed topical cream used daily after bathing.',
      classLevel: 'Primary Grade 1',
      schoolPerformance: 'Showing solid progress in phonetic spelling and handwriting. Enjoys drawing and crafts. Adapting well to structured school days.',
      attendance: [
        { date: '2026-06-22', status: 'Present' },
        { date: '2026-06-23', status: 'Present' },
        { date: '2026-06-24', status: 'Late' },
      ],
      notes: [
        {
          author: 'Elena Rostova',
          note: 'Samuel was late this morning due to some fatigue, but joined activities cheerfully after breakfast.',
          date: '2026-06-24T09:00:00Z',
        },
      ],
      assignedTeacherId: 'usr_teacher',
    },
  ],
  inventory: [
    {
      id: 'inv_1',
      name: 'Canned Beans (400g)',
      category: 'Food Supplies',
      quantity: 140,
      minStockAlert: 50,
      supplier: 'Unity Wholesale Grocers',
      dateAdded: '2026-06-15T08:00:00Z',
      history: [
        {
          action: 'add',
          quantityChanged: 100,
          previousQuantity: 0,
          currentQuantity: 100,
          note: 'Initial stock intake.',
          date: '2026-06-15T08:00:00Z',
          user: 'John Fletcher',
        },
        {
          action: 'stock_in',
          quantityChanged: 50,
          previousQuantity: 100,
          currentQuantity: 150,
          note: 'Monthly donation receipt.',
          date: '2026-06-20T11:00:00Z',
          user: 'John Fletcher',
        },
        {
          action: 'stock_out',
          quantityChanged: 10,
          previousQuantity: 150,
          currentQuantity: 140,
          note: 'Released for Dorm B kitchen weekly prep.',
          date: '2026-06-22T15:30:00Z',
          user: 'John Fletcher',
        },
      ],
    },
    {
      id: 'inv_2',
      name: 'Exercise Notebooks (A5, 80pg)',
      category: 'Education Materials',
      quantity: 35,
      minStockAlert: 60, // Low stock condition!
      supplier: 'Apex Stationery Hub',
      dateAdded: '2026-06-10T09:00:00Z',
      history: [
        {
          action: 'add',
          quantityChanged: 120,
          previousQuantity: 0,
          currentQuantity: 120,
          note: 'Purchased for new term.',
          date: '2026-06-10T09:00:00Z',
          user: 'John Fletcher',
        },
        {
          action: 'stock_out',
          quantityChanged: 85,
          previousQuantity: 120,
          currentQuantity: 35,
          note: 'Issued to Class 1 to 5 students.',
          date: '2026-06-18T14:00:00Z',
          user: 'John Fletcher',
        },
      ],
    },
    {
      id: 'inv_3',
      name: 'First Aid Kit (Standard)',
      category: 'Medical Supplies',
      quantity: 4,
      minStockAlert: 5, // Low stock condition!
      supplier: 'Medix Diagnostics Ltd',
      dateAdded: '2026-06-12T14:00:00Z',
      history: [
        {
          action: 'add',
          quantityChanged: 5,
          previousQuantity: 0,
          currentQuantity: 5,
          note: 'Emergency shelf replenishment.',
          date: '2026-06-12T14:00:00Z',
          user: 'John Fletcher',
        },
        {
          action: 'stock_out',
          quantityChanged: 1,
          previousQuantity: 5,
          currentQuantity: 4,
          note: 'Allocated to Dormitory A warden.',
          date: '2026-06-21T09:30:00Z',
          user: 'John Fletcher',
        },
      ],
    },
    {
      id: 'inv_4',
      name: 'Laundry Detergent (5kg)',
      category: 'Hygiene & Cleaning',
      quantity: 18,
      minStockAlert: 10,
      supplier: 'Unity Wholesale Grocers',
      dateAdded: '2026-06-14T10:00:00Z',
      history: [
        {
          action: 'add',
          quantityChanged: 20,
          previousQuantity: 0,
          currentQuantity: 20,
          note: 'Monthly purchase order.',
          date: '2026-06-14T10:00:00Z',
          user: 'John Fletcher',
        },
        {
          action: 'stock_out',
          quantityChanged: 2,
          previousQuantity: 20,
          currentQuantity: 18,
          note: 'Issued to laundry staff.',
          date: '2026-06-22T08:30:00Z',
          user: 'John Fletcher',
        },
      ],
    },
  ],
  messages: [
    {
      id: 'msg_1',
      senderId: 'usr_admin',
      senderName: 'Sarah Jenkins',
      senderRole: 'Admin',
      recipientId: 'group',
      content: 'Welcome to the School Administrative Portal! Use this chat tab for updates or coordinating repairs and children care.',
      timestamp: '2026-06-23T08:00:00Z',
      readBy: ['usr_admin', 'usr_manager', 'usr_teacher', 'usr_store'],
    },
    {
      id: 'msg_2',
      senderId: 'usr_teacher',
      senderName: 'Elena Rostova',
      senderRole: 'Teacher',
      recipientId: 'usr_manager',
      content: 'Hi Marcus, did you see the leak report I submitted for Dormitory B? The washroom floor is completely wet.',
      timestamp: '2026-06-23T09:35:00Z',
      readBy: ['usr_teacher', 'usr_manager'],
    },
    {
      id: 'msg_3',
      senderId: 'usr_manager',
      senderName: 'Marcus Brody',
      senderRole: 'Facility Manager',
      recipientId: 'usr_teacher',
      content: 'Yes Elena, I saw it! I have shut down the main supply pipe. I am coming over with tools in about 30 minutes to investigate.',
      timestamp: '2026-06-23T09:40:00Z',
      readBy: ['usr_teacher', 'usr_manager'],
    },
    {
      id: 'msg_4',
      senderId: 'usr_store',
      senderName: 'John Fletcher',
      senderRole: 'Store Manager',
      recipientId: 'group',
      content: 'Just a reminder to all staff: we are running low on A5 exercise notebooks (only 35 left). Please let me know if we need a major order.',
      timestamp: '2026-06-24T11:00:00Z',
      readBy: ['usr_store', 'usr_admin'],
    },
  ],
};

export class Database {
  private static load(): DBState {
    try {
      if (fs.existsSync(DATA_FILE_PATH)) {
        const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading database file, falling back to seed:', e);
    }
    // Write seeds
    Database.save(defaultState);
    return defaultState;
  }

  private static save(state: DBState) {
    try {
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving database file:', e);
    }
  }

  static get(): DBState {
    return Database.load();
  }

  static update(updater: (state: DBState) => void): DBState {
    const state = Database.load();
    updater(state);
    Database.save(state);
    return state;
  }
}
