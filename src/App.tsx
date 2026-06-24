import React, { useState, useEffect, useRef } from 'react';
import { 
  Smartphone, Server, Database, BookOpen, Terminal, ArrowRight, Lock, Mail, 
  User, Phone, Shield, Plus, Wrench, AlertTriangle, CheckCircle2, Clock, 
  ChevronRight, GraduationCap, HeartPulse, Activity, FileText, Calendar, 
  Edit, Clipboard, Package, History, Send, MessageSquare, Users, LogOut, 
  Filter, Trash2, X, RotateCcw, Save, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserSession, FacilityIssue, Orphan, InventoryItem, Message, LogEntry 
} from './types.js';
import CodeViewer from './components/CodeViewer.jsx';
import LogConsole from './components/LogConsole.jsx';
import Guide from './components/Guide.jsx';

export default function App() {
  // State for Developer Control Workspace
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'code' | 'logs' | 'guide'>('code');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('backend/server.js');
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // State for Android Simulated Phone
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [emulatorTab, setEmulatorTab] = useState<'dashboard' | 'facilities' | 'children' | 'inventory' | 'chat'>('dashboard');
  
  // Login/Register Form States
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [emailInput, setEmailInput] = useState<string>('admin@school.org');
  const [passwordInput, setPasswordInput] = useState<string>('admin123');
  const [nameInput, setNameInput] = useState<string>('');
  const [roleInput, setRoleInput] = useState<'Admin' | 'Facility Manager' | 'Teacher' | 'Store Manager'>('Admin');
  const [contactInput, setContactInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Edit Profile States
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [editName, setEditName] = useState<string>('');
  const [editContact, setEditContact] = useState<string>('');
  const [editPassword, setEditPassword] = useState<string>('');

  // Loaded DB Lists Inside Emulator (Fetched from backend)
  const [issuesList, setIssuesList] = useState<FacilityIssue[]>([]);
  const [orphansList, setOrphansList] = useState<Orphan[]>([]);
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);

  // Filter States inside emulator
  const [issueFilterStatus, setIssueFilterStatus] = useState<string>('All');
  const [issueFilterPriority, setIssueFilterPriority] = useState<string>('All');
  const [inventorySearch, setInventorySearch] = useState<string>('');
  const [orphanSearch, setOrphanSearch] = useState<string>('');

  // Active Chats States
  const [chatRecipientId, setChatRecipientId] = useState<string>('group'); // 'group' or a specific userId
  const [typedMessage, setTypedMessage] = useState<string>('');

  // Screen creation forms
  const [showAddIssueModal, setShowAddIssueModal] = useState<boolean>(false);
  const [newIssueTitle, setNewIssueTitle] = useState<string>('');
  const [newIssueDesc, setNewIssueDesc] = useState<string>('');
  const [newIssueLocation, setNewIssueLocation] = useState<string>('');
  const [newIssuePriority, setNewIssuePriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newIssueCategory, setNewIssueCategory] = useState<'door' | 'water' | 'toilet' | 'classroom' | 'electrical' | 'furniture' | 'other'>('water');

  const [showAddOrphanModal, setShowAddOrphanModal] = useState<boolean>(false);
  const [newChildName, setNewChildName] = useState<string>('');
  const [newChildAge, setNewChildAge] = useState<string>('');
  const [newChildGender, setNewChildGender] = useState<'Male' | 'Female'>('Male');
  const [newChildGuardian, setNewChildGuardian] = useState<string>('');
  const [newChildContact, setNewChildContact] = useState<string>('');
  const [newChildClass, setNewChildClass] = useState<string>('');
  const [newChildMedical, setNewChildMedical] = useState<string>('');

  const [showAddInventoryModal, setShowAddInventoryModal] = useState<boolean>(false);
  const [newInvName, setNewInvName] = useState<string>('');
  const [newInvCategory, setNewInvCategory] = useState<string>('Food Supplies');
  const [newInvQty, setNewInvQty] = useState<string>('');
  const [newInvAlert, setNewInvAlert] = useState<string>('5');
  const [newInvSupplier, setNewInvSupplier] = useState<string>('');

  // Detail View Modals in emulator
  const [selectedIssue, setSelectedIssue] = useState<FacilityIssue | null>(null);
  const [selectedOrphan, setSelectedOrphan] = useState<Orphan | null>(null);
  const [orphanNewNote, setOrphanNewNote] = useState<string>('');
  const [orphanNewGrade, setOrphanNewGrade] = useState<string>('');
  const [selectedInventory, setSelectedInventory] = useState<InventoryItem | null>(null);
  const [stockQtyChange, setStockQtyChange] = useState<string>('');
  const [stockNote, setStockNote] = useState<string>('');

  // Scroll ref for chat messages inside emulator
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Helper to add a log entry to dev console
  const addLog = (method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'SSE' | 'DB', path: string, status?: number, payload?: any) => {
    const newLog: LogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString(),
      method,
      path,
      status,
      payload: payload ? JSON.stringify(payload, null, 2) : undefined
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Fetch lists on login
  const fetchAllData = async () => {
    if (!authToken) return;
    try {
      // Issues
      addLog('GET', '/api/facilities/issues');
      const issuesRes = await fetch('/api/facilities/issues');
      const issuesData = await issuesRes.json();
      setIssuesList(issuesData);
      addLog('DB', 'Retrieved facility maintenance requests', 200, issuesData);

      // Orphans
      addLog('GET', '/api/orphans');
      const orphansRes = await fetch('/api/orphans');
      const orphansData = await orphansRes.json();
      setOrphansList(orphansData);
      addLog('DB', 'Retrieved children registry folder', 200, orphansData);

      // Inventory
      addLog('GET', '/api/inventory');
      const invRes = await fetch('/api/inventory');
      const invData = await invRes.json();
      setInventoryList(invData);
      addLog('DB', 'Retrieved storage inventory records', 200, invData);

      // Chats
      addLog('GET', '/api/chat/messages');
      const msgRes = await fetch('/api/chat/messages');
      const msgData = await msgRes.json();
      setMessagesList(msgData);
      addLog('DB', 'Retrieved message archive logs', 200, msgData);

      // Users
      addLog('GET', '/api/auth/users');
      const usersRes = await fetch('/api/auth/users');
      const usersData = await usersRes.json();
      setUsersList(usersData);
    } catch (e: any) {
      addLog('GET', 'Error loading administrative records', 500, e.message);
    }
  };

  // Trigger loading data on login
  useEffect(() => {
    if (authToken) {
      fetchAllData();
    }
  }, [authToken]);

  // Connect to the Live SSE event stream for Real-Time Broadcasting!
  useEffect(() => {
    let eventSource: EventSource | null = null;
    
    if (authToken) {
      addLog('SSE', 'Connecting to real-time events stream: /api/chat/stream');
      eventSource = new EventSource('/api/chat/stream');
      
      eventSource.onopen = () => {
        addLog('SSE', 'Real-time pipeline actively established.', 200);
      };

      eventSource.addEventListener('chat_message', (e: any) => {
        const msg = JSON.parse(e.data);
        setMessagesList(prev => {
          if (prev.some(m => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        addLog('SSE', `Broadcast incoming: New chat message from ${msg.senderName}`, 200, msg);
      });

      eventSource.addEventListener('issue_updated', (e: any) => {
        const issue = JSON.parse(e.data);
        setIssuesList(prev => {
          const idx = prev.findIndex(i => i.id === issue.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = issue;
            return copy;
          }
          return [issue, ...prev];
        });
        // Live update active selection
        setSelectedIssue(prev => prev?.id === issue.id ? issue : prev);
        addLog('SSE', `Broadcast incoming: Facility issue ${issue.title} status updated`, 200, issue);
      });

      eventSource.addEventListener('orphan_updated', (e: any) => {
        const child = JSON.parse(e.data);
        setOrphansList(prev => {
          const idx = prev.findIndex(c => c.id === child.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = child;
            return copy;
          }
          return [...prev, child];
        });
        setSelectedOrphan(prev => prev?.id === child.id ? child : prev);
        addLog('SSE', `Broadcast incoming: Children profile ${child.name} modified`, 200, child);
      });

      eventSource.addEventListener('inventory_updated', (e: any) => {
        const item = JSON.parse(e.data);
        setInventoryList(prev => {
          const idx = prev.findIndex(i => i.id === item.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = item;
            return copy;
          }
          return [...prev, item];
        });
        setSelectedInventory(prev => prev?.id === item.id ? item : prev);
        addLog('SSE', `Broadcast incoming: Inventory stock updated for ${item.name}`, 200, item);
      });

      eventSource.addEventListener('inventory_deleted', (e: any) => {
        const payload = JSON.parse(e.data);
        setInventoryList(prev => prev.filter(i => i.id !== payload.id));
        setSelectedInventory(null);
        addLog('SSE', `Broadcast incoming: Inventory item removed`, 200, payload);
      });

      eventSource.onerror = (err) => {
        addLog('SSE', 'Event stream disconnected, automatic retry active.', 500);
      };
    }

    return () => {
      if (eventSource) {
        eventSource.close();
        addLog('SSE', 'Event stream connection closed.');
      }
    };
  }, [authToken]);

  // Handle Login Request
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    addLog('POST', '/api/auth/login', undefined, { email: emailInput });

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
        addLog('POST', '/api/auth/login', res.status, data);
      } else {
        setAuthToken(data.token);
        setCurrentUser(data.user);
        setEditName(data.user.name);
        setEditContact(data.user.contact);
        addLog('POST', '/api/auth/login', 200, { token: data.token, user: data.user });
      }
    } catch (err: any) {
      setAuthError('Connection failed. Please verify API server status.');
      addLog('POST', '/api/auth/login', 500, err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Registration Request
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    const signupPayload = { name: nameInput, email: emailInput, password: passwordInput, role: roleInput, contact: contactInput };
    addLog('POST', '/api/auth/register', undefined, signupPayload);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupPayload)
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Registration failed');
        addLog('POST', '/api/auth/register', res.status, data);
      } else {
        setAuthToken(data.token);
        setCurrentUser(data.user);
        setEditName(data.user.name);
        setEditContact(data.user.contact);
        addLog('POST', '/api/auth/register', 200, data);
      }
    } catch (err: any) {
      setAuthError('Registration connection failed.');
      addLog('POST', '/api/auth/register', 500, err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Profile Update Request
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const payload = { id: currentUser.id, name: editName, contact: editContact, password: editPassword || undefined };
    addLog('POST', '/api/auth/update', undefined, payload);

    try {
      const res = await fetch('/api/auth/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(prev => prev ? { ...prev, name: data.name, contact: data.contact } : null);
        setIsEditingProfile(false);
        setEditPassword('');
        addLog('POST', '/api/auth/update', 200, data);
      } else {
        addLog('POST', '/api/auth/update', res.status, data);
      }
    } catch (e: any) {
      addLog('POST', '/api/auth/update', 500, e.message);
    }
  };

  // Create Issue Request
  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const payload = {
      title: newIssueTitle,
      description: newIssueDesc,
      location: newIssueLocation,
      priority: newIssuePriority,
      category: newIssueCategory,
      reportedBy: currentUser.id,
      reportedByName: currentUser.name
    };

    addLog('POST', '/api/facilities/issues', undefined, payload);
    try {
      const res = await fetch('/api/facilities/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddIssueModal(false);
        setNewIssueTitle('');
        setNewIssueDesc('');
        setNewIssueLocation('');
        addLog('POST', '/api/facilities/issues', 201, data);
      } else {
        addLog('POST', '/api/facilities/issues', res.status, data);
      }
    } catch (e: any) {
      addLog('POST', '/api/facilities/issues', 500, e.message);
    }
  };

  // Assign or change status of maintenance request
  const handleUpdateIssueStatus = async (issueId: string, status: 'Pending' | 'In Progress' | 'Completed', notes: string) => {
    if (!currentUser) return;
    const payload = {
      status,
      notes,
      assignedTo: currentUser.role === 'Facility Manager' ? currentUser.id : undefined,
      assignedToName: currentUser.role === 'Facility Manager' ? currentUser.name : undefined,
      updatedBy: currentUser.name
    };

    addLog('PUT', `/api/facilities/issues/${issueId}`, undefined, payload);
    try {
      const res = await fetch(`/api/facilities/issues/${issueId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        addLog('PUT', `/api/facilities/issues/${issueId}`, 200, data);
      } else {
        addLog('PUT', `/api/facilities/issues/${issueId}`, res.status, data);
      }
    } catch (e: any) {
      addLog('PUT', `/api/facilities/issues/${issueId}`, 500, e.message);
    }
  };

  // Add Orphan Request
  const handleCreateOrphan = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: newChildName,
      age: newChildAge,
      gender: newChildGender,
      guardianName: newChildGuardian,
      guardianContact: newChildContact,
      classLevel: newChildClass,
      medicalRecord: newChildMedical
    };

    addLog('POST', '/api/orphans', undefined, payload);
    try {
      const res = await fetch('/api/orphans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddOrphanModal(false);
        setNewChildName('');
        setNewChildAge('');
        setNewChildGuardian('');
        setNewChildContact('');
        setNewChildClass('');
        setNewChildMedical('');
        addLog('POST', '/api/orphans', 201, data);
      } else {
        addLog('POST', '/api/orphans', res.status, data);
      }
    } catch (e: any) {
      addLog('POST', '/api/orphans', 500, e.message);
    }
  };

  // Update Orphan Details (Academic summary, notes, attendance)
  const handleUpdateOrphan = async (orphanId: string, updates: { noteText?: string, attendanceStatus?: 'Present' | 'Absent' | 'Late', newGrade?: string }) => {
    if (!currentUser) return;
    const payload: any = {};
    if (updates.noteText) {
      payload.note = { author: currentUser.name, text: updates.noteText };
    }
    if (updates.attendanceStatus) {
      payload.attendance = { date: new Date().toISOString().split('T')[0], status: updates.attendanceStatus };
    }
    if (updates.newGrade) {
      payload.schoolPerformance = updates.newGrade;
    }

    addLog('PUT', `/api/orphans/${orphanId}`, undefined, payload);
    try {
      const res = await fetch(`/api/orphans/${orphanId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setOrphanNewNote('');
        setOrphanNewGrade('');
        addLog('PUT', `/api/orphans/${orphanId}`, 200, data);
      } else {
        addLog('PUT', `/api/orphans/${orphanId}`, res.status, data);
      }
    } catch (e: any) {
      addLog('PUT', `/api/orphans/${orphanId}`, 500, e.message);
    }
  };

  // Create Inventory Item Request
  const handleCreateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const payload = {
      name: newInvName,
      category: newInvCategory,
      quantity: newInvQty,
      minStockAlert: newInvAlert,
      supplier: newInvSupplier,
      user: currentUser.name
    };

    addLog('POST', '/api/inventory', undefined, payload);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddInventoryModal(false);
        setNewInvName('');
        setNewInvQty('');
        setNewInvAlert('5');
        setNewInvSupplier('');
        addLog('POST', '/api/inventory', 201, data);
      } else {
        addLog('POST', '/api/inventory', res.status, data);
      }
    } catch (e: any) {
      addLog('POST', '/api/inventory', 500, e.message);
    }
  };

  // Update Stock levels
  const handleUpdateInventoryStock = async (itemId: string, action: 'stock_in' | 'stock_out', qty: number, note: string) => {
    if (!currentUser) return;
    const payload = {
      action,
      quantityChange: qty,
      note,
      user: currentUser.name
    };

    addLog('PUT', `/api/inventory/${itemId}`, undefined, payload);
    try {
      const res = await fetch(`/api/inventory/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setStockQtyChange('');
        setStockNote('');
        addLog('PUT', `/api/inventory/${itemId}`, 200, data);
      } else {
        addLog('PUT', `/api/inventory/${itemId}`, res.status, data);
      }
    } catch (e: any) {
      addLog('PUT', `/api/inventory/${itemId}`, 500, e.message);
    }
  };

  // Delete Inventory Item
  const handleDeleteInventoryItem = async (itemId: string) => {
    addLog('DELETE', `/api/inventory/${itemId}`);
    try {
      const res = await fetch(`/api/inventory/${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        addLog('DELETE', `/api/inventory/${itemId}`, 200, { success: true });
      } else {
        const data = await res.json();
        addLog('DELETE', `/api/inventory/${itemId}`, res.status, data);
      }
    } catch (e: any) {
      addLog('DELETE', `/api/inventory/${itemId}`, 500, e.message);
    }
  };

  // Send message inside chat
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !typedMessage.trim()) return;

    const payload = {
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      recipientId: chatRecipientId,
      content: typedMessage
    };

    addLog('POST', '/api/chat/messages', undefined, payload);
    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setTypedMessage('');
        addLog('POST', '/api/chat/messages', 201, data);
      } else {
        addLog('POST', '/api/chat/messages', res.status, data);
      }
    } catch (e: any) {
      addLog('POST', '/api/chat/messages', 500, e.message);
    }
  };

  // Auto scroll chat to bottom when chat updates
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messagesList, emulatorTab, chatRecipientId]);

  // Log out action
  const handleLogout = () => {
    addLog('POST', 'Staff session terminated. Logged out.', 200);
    setAuthToken(null);
    setCurrentUser(null);
    setEmulatorTab('dashboard');
    setSelectedIssue(null);
    setSelectedOrphan(null);
    setSelectedInventory(null);
  };

  // Filters inside emulator calculation
  const filteredIssues = issuesList.filter(issue => {
    const matchesStatus = issueFilterStatus === 'All' || issue.status === issueFilterStatus;
    const matchesPriority = issueFilterPriority === 'All' || issue.priority === issueFilterPriority;
    return matchesStatus && matchesPriority;
  });

  const filteredOrphans = orphansList.filter(o => 
    o.name.toLowerCase().includes(orphanSearch.toLowerCase()) ||
    o.classLevel.toLowerCase().includes(orphanSearch.toLowerCase())
  );

  const filteredInventory = inventoryList.filter(i => 
    i.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
    i.category.toLowerCase().includes(inventorySearch.toLowerCase())
  );

  // Quick switch logins for testing
  const quickSwitchUser = (email: string, pass: string) => {
    setEmailInput(email);
    setPasswordInput(pass);
    setIsRegistering(false);
  };

  // Pre-seed mock trigger logs for initial app entry
  useEffect(() => {
    addLog('DB', 'JSON-based persistent filesystem active: data-store.json', 200);
    addLog('GET', 'Vite reverse-proxy node launched on port 3000', 200);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans select-none overflow-hidden h-screen">
      {/* Master Top Control Bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm z-10 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white font-bold flex items-center justify-center">
            <Smartphone size={20} />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 flex items-center space-x-2">
              <span>Orphanage Management System Workspace</span>
              <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-100 px-1.5 py-0.5 rounded font-mono font-bold ml-2 select-all">
                v1.0.0 Stable
              </span>
            </h1>
            <p className="text-[11px] text-slate-500">
              Interactive workspace demonstrating React Native client & Express.js full-stack APIs
            </p>
          </div>
        </div>

        {/* Database Sync Status Indicators */}
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-2 text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full font-medium">
            <Server size={14} className="text-blue-600" />
            <span className="text-slate-600 font-semibold">Express:</span>
            <span className="text-emerald-600 font-bold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse mr-1"></span>
              PORT 3000
            </span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full font-medium">
            <Database size={14} className="text-purple-600" />
            <span className="text-slate-600 font-semibold">Database:</span>
            <span className="text-purple-600 font-bold">MOCK_MONGOOSE</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Split Screen */}
      <div className="flex-1 flex overflow-hidden min-h-0 bg-[#F8FAFC]">
        
        {/* Left Side: Developer Control workspace tabs (60% width) */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0 border-r border-slate-200 p-4">
          
          {/* Workspace Tabs Controls */}
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveWorkspaceTab('code')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeWorkspaceTab === 'code' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
                id="tab_code_explorer"
              >
                <Terminal size={14} />
                <span>React Native Codebase</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('logs')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeWorkspaceTab === 'logs' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
                id="tab_live_logs"
              >
                <Database size={14} />
                <span>Backend Logs Terminal</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('guide')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeWorkspaceTab === 'guide' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
                id="tab_setup_guide"
              >
                <BookOpen size={14} />
                <span>Setup & Deploy Guide</span>
              </button>
            </div>

            <div className="text-[11px] text-slate-400 font-mono">
              Workspace Folder: <span className="text-slate-700 font-semibold">/src/</span>
            </div>
          </div>

          {/* Active Workspace Panel Container */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {activeWorkspaceTab === 'code' && (
              <CodeViewer 
                selectedFilePath={selectedFilePath} 
                onFileSelect={(file) => setSelectedFilePath(file.path)} 
              />
            )}

            {activeWorkspaceTab === 'logs' && (
              <LogConsole 
                logs={logs} 
                onClear={() => setLogs([])} 
              />
            )}

            {activeWorkspaceTab === 'guide' && (
              <div className="bg-white border border-gray-200 rounded-xl h-full overflow-hidden">
                <Guide />
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Virtual Android Device (40% width) */}
        <div className="w-[430px] shrink-0 bg-slate-100 p-4 flex flex-col items-center justify-center select-none">
          
          {/* Detailed Phone Chassis styling */}
          <div className="relative w-[360px] h-[720px] bg-[#0F172A] rounded-[48px] p-3 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)] border-[6px] border-slate-800 flex flex-col overflow-hidden">
            
            {/* Speaker & Sensor Notch Cutout */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#0F172A] rounded-b-2xl z-50 flex items-center justify-center">
              <div className="w-12 h-1 bg-slate-700 rounded-full mb-1"></div>
              <div className="w-2 h-2 bg-[#1e293b] rounded-full absolute right-6 border border-slate-900"></div>
            </div>

            {/* Inner Phone Screen */}
            <div className="flex-1 bg-[#F8FAFC] rounded-[36px] overflow-hidden flex flex-col text-slate-800 text-xs font-sans relative">
              
              {/* StatusBar */}
              <div className="bg-white px-6 pt-6 pb-2.5 flex justify-between items-center text-[10px] font-bold text-slate-500 shrink-0 select-none border-b border-slate-100 shadow-sm">
                <span className="font-semibold tracking-tight text-slate-800">15:58</span>
                <div className="flex items-center space-x-1">
                  <span>5G</span>
                  <div className="w-3.5 h-2 bg-slate-700 rounded-sm"></div>
                </div>
              </div>

              {/* Simulated Client App Screen Routing */}
              <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative bg-[#F8FAFC]">
                {!authToken ? (
                  /* --- AUTH / LOGIN ROUTE --- */
                  <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto bg-white">
                    <div className="mt-6">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-600/10 font-bold">
                        <Smartphone size={24} />
                      </div>
                      <h2 className="text-xl font-bold text-slate-900 tracking-tight">Staff Portal</h2>
                      <p className="text-slate-500 text-[11px] mt-1.5 leading-relaxed">
                        Orphanage operations, child progress registries, maintenance reports and live inventory manager.
                      </p>

                      {authError && (
                        <div className="mt-4 p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-[10px] flex items-center space-x-1.5 leading-normal">
                          <AlertCircle size={14} className="shrink-0" />
                          <span>{authError}</span>
                        </div>
                      )}

                      <form onSubmit={isRegistering ? handleRegister : handleLogin} className="mt-5 space-y-3.5">
                        {isRegistering && (
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                            <input 
                              type="text" 
                              required
                              placeholder="Elena Rostova"
                              value={nameInput}
                              onChange={(e) => setNameInput(e.target.value)}
                              className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email address</label>
                          <input 
                            type="email" 
                            required
                            placeholder="teacher@school.org"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Password</label>
                          <input 
                            type="password" 
                            required
                            placeholder="••••••••"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                          />
                        </div>

                        {isRegistering && (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role Type</label>
                              <select
                                value={roleInput}
                                onChange={(e) => setRoleInput(e.target.value as any)}
                                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-[11px] focus:outline-none"
                              >
                                <option value="Admin">Admin</option>
                                <option value="Facility Manager">Facility Manager</option>
                                <option value="Teacher">Teacher</option>
                                <option value="Store Manager">Store Manager</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</label>
                              <input 
                                type="text"
                                placeholder="+1 555-0102"
                                value={contactInput}
                                onChange={(e) => setContactInput(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-xs focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs mt-2 transition shadow-lg shadow-blue-600/10 flex items-center justify-center space-x-2"
                        >
                          {authLoading ? (
                            <span>Authenticating...</span>
                          ) : (
                            <>
                              <span>{isRegistering ? 'Create Account' : 'Access Dashboard'}</span>
                              <ArrowRight size={14} />
                            </>
                          )}
                        </button>
                      </form>

                      {/* Demo User Switch shortcuts */}
                      {!isRegistering && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Simulated Testing Profiles:</span>
                          <div className="grid grid-cols-2 gap-2 text-[9px]">
                            <button 
                              onClick={() => quickSwitchUser('admin@school.org', 'admin123')}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-800 p-2 rounded-xl border border-slate-200 font-medium truncate flex items-center justify-between transition"
                            >
                              <span>Sarah (Admin)</span>
                              <Shield size={10} className="text-blue-500 shrink-0" />
                            </button>
                            <button 
                              onClick={() => quickSwitchUser('manager@school.org', 'manager123')}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-800 p-2 rounded-xl border border-slate-200 font-medium truncate flex items-center justify-between transition"
                            >
                              <span>Marcus (Facility)</span>
                              <Wrench size={10} className="text-amber-500 shrink-0" />
                            </button>
                            <button 
                              onClick={() => quickSwitchUser('teacher@school.org', 'teacher123')}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-800 p-2 rounded-xl border border-slate-200 font-medium truncate flex items-center justify-between transition"
                            >
                              <span>Elena (Teacher)</span>
                              <GraduationCap size={10} className="text-emerald-500 shrink-0" />
                            </button>
                            <button 
                              onClick={() => quickSwitchUser('store@school.org', 'store123')}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-800 p-2 rounded-xl border border-slate-200 font-medium truncate flex items-center justify-between transition"
                            >
                              <span>John (Store)</span>
                              <Package size={10} className="text-purple-500 shrink-0" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="text-center mt-4">
                      <button
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-[10px] font-bold text-blue-600 hover:underline"
                        id="btn_toggle_auth_mode"
                      >
                        {isRegistering ? 'Have an account? Log In' : 'New team staff? Register here'}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* --- LOGGED IN STAFF DASHBOARD ROUTES --- */
                  <div className="flex-1 flex flex-col min-h-0 bg-[#F8FAFC] text-slate-800">
                    
                    {/* Header bar indicating logged user */}
                    <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0 shadow-sm z-10">
                      <div className="flex items-center space-x-2.5">
                        <img 
                          src={currentUser?.avatar} 
                          alt="avatar" 
                          className="w-9 h-9 rounded-full ring-2 ring-blue-500/10 object-cover" 
                        />
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 leading-tight truncate max-w-[130px]">
                            {currentUser?.name}
                          </h4>
                          <span className="text-[9px] text-blue-600 font-bold bg-blue-600/10 px-2 py-0.5 rounded leading-none block w-max mt-1">
                            {currentUser?.role}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="p-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-500 rounded-xl transition"
                        title="Log out"
                        id="btn_phone_logout"
                      >
                        <LogOut size={14} />
                      </button>
                    </div>

                    {/* Sub View Contents (Based on emulatorTab) */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      
                      {/* --- VIEW: MAIN DASHBOARD --- */}
                      {emulatorTab === 'dashboard' && (
                        <div className="space-y-4">
                          {/* Profile details block */}
                          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm relative">
                            {isEditingProfile ? (
                              <form onSubmit={handleUpdateProfile} className="space-y-3">
                                <h4 className="font-bold text-xs text-slate-900 font-sans">Edit Profile Information</h4>
                                <div>
                                  <label className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Name</label>
                                  <input 
                                    type="text" 
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl p-2 text-[11px] focus:outline-none focus:border-blue-600 focus:bg-white transition"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Phone</label>
                                  <input 
                                    type="text" 
                                    value={editContact}
                                    onChange={(e) => setEditContact(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl p-2 text-[11px] focus:outline-none focus:border-blue-600 focus:bg-white transition"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Change Password</label>
                                  <input 
                                    type="password" 
                                    placeholder="••••••••"
                                    value={editPassword}
                                    onChange={(e) => setEditPassword(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl p-2 text-[11px] focus:outline-none focus:border-blue-600 focus:bg-white transition"
                                  />
                                </div>
                                <div className="flex space-x-2 pt-1">
                                  <button 
                                    type="submit" 
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] transition"
                                  >
                                    Save Updates
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => setIsEditingProfile(false)}
                                    className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-[10px] transition"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex justify-between items-start">
                                  <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Staff Dashboard</h3>
                                  <button 
                                    onClick={() => setIsEditingProfile(true)}
                                    className="text-[10px] text-blue-600 hover:underline font-bold"
                                  >
                                    Edit Profile
                                  </button>
                                </div>
                                <div className="space-y-1.5 text-slate-600 text-[11px]">
                                  <p className="flex items-center space-x-2">
                                    <Mail size={12} className="text-slate-400" />
                                    <span>{currentUser?.email}</span>
                                  </p>
                                  <p className="flex items-center space-x-2">
                                    <Phone size={12} className="text-slate-400" />
                                    <span>{currentUser?.contact || 'No phone registered'}</span>
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Quick KPI stats block based on role */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col justify-between shadow-sm">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Repairs</span>
                              <div className="flex items-baseline space-x-1 mt-1.5">
                                <span className="text-2xl font-bold text-slate-900">
                                  {issuesList.filter(i => i.status === 'Pending').length}
                                </span>
                                <span className="text-[9px] text-slate-400 font-medium">issues</span>
                              </div>
                            </div>

                            <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col justify-between shadow-sm">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Low Stock Alerts</span>
                              <div className="flex items-baseline space-x-1 mt-1.5">
                                <span className="text-2xl font-bold text-red-600">
                                  {inventoryList.filter(i => i.quantity <= i.minStockAlert).length}
                                </span>
                                <span className="text-[9px] text-slate-400 font-medium">commodities</span>
                              </div>
                            </div>
                          </div>

                          {/* Task summary block for Facility Managers */}
                          {currentUser?.role === 'Facility Manager' && (
                            <div className="bg-[#0F172A] text-white rounded-xl p-4 shadow-lg border border-slate-800">
                              <h4 className="font-bold text-[10px] uppercase tracking-wider text-slate-400">Work Assignment Queue</h4>
                              <p className="text-xl font-bold mt-1">
                                {issuesList.filter(i => i.assignedTo === currentUser.id && i.status !== 'Completed').length} Pending Tasks
                              </p>
                              <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                                Tap the Facilities tab below to view issues, report on repairs, or change log statuses.
                              </p>
                            </div>
                          )}

                          {/* Task summary block for Teachers */}
                          {currentUser?.role === 'Teacher' && (
                            <div className="bg-blue-600 text-white rounded-xl p-4 shadow-lg">
                              <h4 className="font-bold text-[10px] uppercase tracking-wider text-blue-100">Class Registry</h4>
                              <p className="text-xl font-bold mt-1">
                                {orphansList.length} Children enrolled
                              </p>
                              <p className="text-[10px] text-blue-100 mt-1 leading-relaxed">
                                Access the Children register tab below to manage grades, report medical concerns, or complete daily attendance sheets.
                              </p>
                            </div>
                          )}

                          {/* Recent logs stream snapshot */}
                          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Recent Facility Alerts</h4>
                            <div className="space-y-2 max-h-[140px] overflow-y-auto">
                              {issuesList.slice(0, 3).map(issue => (
                                <div key={issue.id} className="flex items-start space-x-2.5 text-[11px] pb-2 border-b border-slate-100 last:border-none">
                                  <div className="p-1 bg-amber-50 text-amber-600 rounded-lg shrink-0">
                                    <Wrench size={12} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-800 truncate">{issue.title}</p>
                                    <span className={`text-[9px] font-bold ${
                                      issue.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'
                                    }`}>
                                      {issue.status} • {issue.priority} Priority
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* --- VIEW: FACILITIES MAINTENANCE LOG --- */}
                      {emulatorTab === 'facilities' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-800">Maintenance Request Log</h3>
                            <button
                              onClick={() => setShowAddIssueModal(true)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-1 shadow-sm transition"
                            >
                              <Plus size={12} />
                              <span>Log Issue</span>
                            </button>
                          </div>

                          {/* Filter Bar */}
                          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between text-[10px]">
                            <div className="flex items-center space-x-1">
                              <Filter size={12} className="text-slate-400" />
                              <span className="text-slate-500 font-semibold">Status:</span>
                              <select 
                                value={issueFilterStatus} 
                                onChange={(e) => setIssueFilterStatus(e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] focus:outline-none"
                              >
                                <option value="All">All</option>
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </div>

                            <div className="flex items-center space-x-1.5">
                              <span className="text-slate-500 font-semibold">Priority:</span>
                              <select 
                                value={issueFilterPriority} 
                                onChange={(e) => setIssueFilterPriority(e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] focus:outline-none"
                              >
                                <option value="All">All</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                              </select>
                            </div>
                          </div>

                          {/* List of issues */}
                          <div className="space-y-2.5">
                            {filteredIssues.map(issue => (
                              <div
                                key={issue.id}
                                onClick={() => setSelectedIssue(issue)}
                                className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 cursor-pointer transition flex items-start space-x-3"
                              >
                                <div className={`p-2.5 rounded-xl shrink-0 ${
                                  issue.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                  issue.status === 'In Progress' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                                }`}>
                                  <Wrench size={16} />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      issue.priority === 'High' ? 'bg-red-50 text-red-600' :
                                      issue.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                      {issue.priority} Priority
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono font-medium">
                                      {issue.location.split(',')[0]}
                                    </span>
                                  </div>

                                  <h4 className="font-bold text-xs text-slate-800 mt-1 truncate">
                                    {issue.title}
                                  </h4>
                                  <p className="text-[10px] text-slate-500 truncate mt-0.5 leading-relaxed">
                                    {issue.description}
                                  </p>

                                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                                    <span className="text-slate-400">By {issue.reportedByName}</span>
                                    <span className={`font-bold ${
                                      issue.status === 'Completed' ? 'text-emerald-600' :
                                      issue.status === 'In Progress' ? 'text-blue-600' : 'text-amber-600'
                                    }`}>
                                      {issue.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* --- VIEW: ORPHANS REGISTER --- */}
                      {emulatorTab === 'children' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-800">Children Repository</h3>
                            <button
                              onClick={() => setShowAddOrphanModal(true)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-1 shadow-sm transition"
                            >
                              <Plus size={12} />
                              <span>Add Profile</span>
                            </button>
                          </div>

                          {/* Search */}
                          <input
                            type="text"
                            placeholder="Search children profiles..."
                            value={orphanSearch}
                            onChange={(e) => setOrphanSearch(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition shadow-sm"
                          />

                          {/* List */}
                          <div className="space-y-2.5">
                            {filteredOrphans.map(child => {
                              const todayStr = new Date().toISOString().split('T')[0];
                              const todaysAttendance = child.attendance.find(a => a.date === todayStr);

                              return (
                                <div
                                  key={child.id}
                                  onClick={() => setSelectedOrphan(child)}
                                  className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 cursor-pointer transition flex items-center justify-between"
                                >
                                  <div className="flex items-center space-x-3 min-w-0">
                                    <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                                      {child.name.charAt(0)}
                                    </div>
                                    <div className="min-w-0">
                                      <h4 className="font-bold text-xs text-slate-800 truncate">{child.name}</h4>
                                      <span className="text-[10px] text-slate-500 font-medium">
                                        Age {child.age} • {child.classLevel}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-2 shrink-0">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      todaysAttendance?.status === 'Present' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                      todaysAttendance?.status === 'Absent' ? 'bg-red-50 text-red-600 border border-red-100' :
                                      todaysAttendance?.status === 'Late' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-slate-100 text-slate-400'
                                    }`}>
                                      {todaysAttendance?.status || 'No Attendance'}
                                    </span>
                                    <ChevronRight size={14} className="text-slate-400" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* --- VIEW: STORE INVENTORY --- */}
                      {emulatorTab === 'inventory' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-800">Store Supplies Catalog</h3>
                            <button
                              onClick={() => setShowAddInventoryModal(true)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center space-x-1 shadow-sm transition"
                            >
                              <Plus size={12} />
                              <span>New Supplies</span>
                            </button>
                          </div>

                          {/* Search */}
                          <input
                            type="text"
                            placeholder="Search supplies inventory..."
                            value={inventorySearch}
                            onChange={(e) => setInventorySearch(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition shadow-sm"
                          />

                          {/* Catalog list */}
                          <div className="space-y-2.5">
                            {filteredInventory.map(item => {
                              const isLowStock = item.quantity <= item.minStockAlert;
                              return (
                                <div
                                  key={item.id}
                                  onClick={() => setSelectedInventory(item)}
                                  className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 cursor-pointer transition flex items-center justify-between"
                                >
                                  <div className="flex items-center space-x-3 min-w-0">
                                    <div className={`p-2.5 rounded-xl shrink-0 ${isLowStock ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-600'}`}>
                                      <Package size={16} />
                                    </div>
                                    <div className="min-w-0">
                                      <h4 className="font-bold text-xs text-slate-800 truncate">{item.name}</h4>
                                      <span className="text-[10px] text-slate-500 block truncate">{item.category}</span>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    <span className="text-sm font-bold text-slate-900 block">{item.quantity}</span>
                                    {isLowStock ? (
                                      <span className="text-[8px] font-bold text-red-600 uppercase tracking-wider block bg-red-50 px-1 rounded">
                                        LOW STOCK
                                      </span>
                                    ) : (
                                      <span className="text-[9px] text-slate-400 block font-medium">Qty</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* --- VIEW: TEAM CHAT MESSAGES --- */}
                      {emulatorTab === 'chat' && (
                        <div className="flex-1 flex flex-col min-h-[380px] bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                          {/* Channel/User Selector header */}
                          <div className="bg-slate-50 border-b border-slate-200 p-2.5 flex items-center space-x-2 overflow-x-auto select-none">
                            <button
                              onClick={() => setChatRecipientId('group')}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold transition shrink-0 ${
                                chatRecipientId === 'group' 
                                  ? 'bg-blue-600 text-white' 
                                  : 'bg-slate-200/60 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              General Board
                            </button>

                            {usersList.map(u => (
                              <button
                                key={u.id}
                                onClick={() => setChatRecipientId(u.id)}
                                className={`px-3 py-1 rounded-full text-[10px] font-bold transition shrink-0 flex items-center space-x-1.5 ${
                                  chatRecipientId === u.id 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-slate-200/60 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span>{u.name.split(' ')[0]}</span>
                              </button>
                            ))}
                          </div>

                          {/* Chat Messages Log */}
                          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-slate-50/50 max-h-[300px]">
                            {messagesList
                              .filter(m => {
                                if (chatRecipientId === 'group') {
                                  return m.recipientId === 'group';
                                } else {
                                  // 1 to 1 Chat filters
                                  return (
                                    (m.senderId === currentUser?.id && m.recipientId === chatRecipientId) ||
                                    (m.senderId === chatRecipientId && m.recipientId === currentUser?.id)
                                  );
                                }
                              })
                              .map(msg => {
                                const isSelf = msg.senderId === currentUser?.id;
                                return (
                                  <div 
                                    key={msg.id} 
                                    className={`flex flex-col max-w-[75%] ${
                                      isSelf ? 'ml-auto items-end' : 'mr-auto items-start'
                                    }`}
                                  >
                                    {!isSelf && (
                                      <span className="text-[8px] font-bold text-slate-500 mb-0.5 ml-1">
                                        {msg.senderName} ({msg.senderRole})
                                      </span>
                                    )}
                                    <div className={`p-2.5 rounded-2xl text-[11px] leading-normal shadow-sm ${
                                      isSelf 
                                        ? 'bg-blue-600 text-white rounded-tr-none' 
                                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                                    }`}>
                                      <p>{msg.content}</p>
                                    </div>
                                    <span className="text-[8px] text-slate-400 mt-0.5 px-1">
                                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                );
                              })}
                            <div ref={chatBottomRef}></div>
                          </div>

                          {/* Sending Input Bar */}
                          <form onSubmit={handleSendMessage} className="p-2.5 border-t border-slate-200 bg-white flex space-x-1.5">
                            <input
                              type="text"
                              placeholder="Type a staff message..."
                              value={typedMessage}
                              onChange={(e) => setTypedMessage(e.target.value)}
                              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                            />
                            <button
                              type="submit"
                              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl shrink-0 transition"
                            >
                              <Send size={12} />
                            </button>
                          </form>
                        </div>
                      )}

                    </div>

                    {/* Bottom Nav tabs customized for role authorization scopes */}
                    <nav className="bg-white border-t border-slate-200 px-3 py-2.5 flex justify-around items-center shrink-0 text-slate-400 select-none">
                      <button
                        onClick={() => setEmulatorTab('dashboard')}
                        className={`flex flex-col items-center space-y-1 ${emulatorTab === 'dashboard' ? 'text-blue-600 font-bold' : 'hover:text-slate-600 font-medium'}`}
                        id="btn_tab_dashboard"
                      >
                        <Activity size={16} />
                        <span className="text-[9px]">Home</span>
                      </button>

                      {/* Facilities tab */}
                      {(currentUser?.role === 'Admin' || currentUser?.role === 'Facility Manager') && (
                        <button
                          onClick={() => setEmulatorTab('facilities')}
                          className={`flex flex-col items-center space-y-1 ${emulatorTab === 'facilities' ? 'text-blue-600 font-bold' : 'hover:text-slate-600 font-medium'}`}
                          id="btn_tab_facilities"
                        >
                          <Wrench size={16} />
                          <span className="text-[9px]">Repairs</span>
                        </button>
                      )}

                      {/* Children tab */}
                      {(currentUser?.role === 'Admin' || currentUser?.role === 'Teacher') && (
                        <button
                          onClick={() => setEmulatorTab('children')}
                          className={`flex flex-col items-center space-y-1 ${emulatorTab === 'children' ? 'text-blue-600 font-bold' : 'hover:text-slate-600 font-medium'}`}
                          id="btn_tab_children"
                        >
                          <Users size={16} />
                          <span className="text-[9px]">Children</span>
                        </button>
                      )}

                      {/* Inventory tab */}
                      {(currentUser?.role === 'Admin' || currentUser?.role === 'Store Manager') && (
                        <button
                          onClick={() => setEmulatorTab('inventory')}
                          className={`flex flex-col items-center space-y-1 ${emulatorTab === 'inventory' ? 'text-blue-600 font-bold' : 'hover:text-slate-600 font-medium'}`}
                          id="btn_tab_inventory"
                        >
                          <Package size={16} />
                          <span className="text-[9px]">Store</span>
                        </button>
                      )}

                      <button
                        onClick={() => setEmulatorTab('chat')}
                        className={`flex flex-col items-center space-y-1 ${emulatorTab === 'chat' ? 'text-blue-600' : 'hover:text-slate-600'}`}
                        id="btn_tab_chat"
                      >
                        <MessageSquare size={16} />
                        <span className="text-[9px]">Chat</span>
                      </button>
                    </nav>

                  </div>
                )}
              </div>

              {/* Back / Home navigation simulation at bottom bar */}
              <div className="bg-white border-t border-slate-100 py-3 flex justify-around items-center shrink-0 text-slate-400 select-none">
                <button 
                  onClick={() => {
                    if (selectedIssue) setSelectedIssue(null);
                    else if (selectedOrphan) setSelectedOrphan(null);
                    else if (selectedInventory) setSelectedInventory(null);
                    else setEmulatorTab('dashboard');
                  }}
                  className="hover:text-slate-800"
                >
                  <ChevronRight size={18} className="rotate-180" />
                </button>
                <div 
                  onClick={() => {
                    setSelectedIssue(null);
                    setSelectedOrphan(null);
                    setSelectedInventory(null);
                    setEmulatorTab('dashboard');
                  }}
                  className="w-4 h-4 rounded-full border-2 border-slate-300 cursor-pointer hover:border-slate-800"
                ></div>
                <div className="w-3.5 h-3.5 border-2 border-slate-300 rounded hover:border-slate-800"></div>
              </div>

            </div>

            {/* Simulated overlay detail panels to represent React Native navigation card stacking! */}
            <AnimatePresence>
              {/* --- STACK CARD: FACILITY REQUEST DETAIL --- */}
              {selectedIssue && (
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25 }}
                  className="absolute inset-x-0 bottom-12 top-10 bg-white rounded-t-[36px] overflow-hidden flex flex-col text-xs text-slate-800 z-40 border-t border-slate-200 shadow-2xl"
                >
                  <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Request details</span>
                      <h4 className="font-extrabold text-xs text-slate-850">Task Overview</h4>
                    </div>
                    <button onClick={() => setSelectedIssue(null)} className="p-1.5 hover:bg-slate-200/60 text-slate-500 hover:text-slate-850 rounded-xl transition">
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-950 leading-tight">{selectedIssue.title}</h3>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                          selectedIssue.priority === 'High' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {selectedIssue.priority} Priority
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold">{selectedIssue.location}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px] leading-relaxed text-slate-700">
                      <p>{selectedIssue.description}</p>
                    </div>

                    {/* Historical Progress updates log */}
                    <div className="space-y-2">
                      <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wide">Repair History timeline</h4>
                      <div className="space-y-3 pl-2.5 border-l border-slate-200">
                        {selectedIssue.repairHistory.map((history, idx) => (
                          <div key={idx} className="relative pb-1">
                            <span className="absolute -left-4 top-1.5 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-white"></span>
                            <div className="pl-3.5">
                              <span className="block text-[10px] text-slate-400 font-medium">
                                {new Date(history.updatedAt).toLocaleDateString()} at {new Date(history.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <p className="font-bold text-slate-800 text-[11px] mt-0.5">{history.notes}</p>
                              <span className="text-[9px] font-medium text-blue-600">Updated by {history.updatedBy} ({history.status})</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Facility Manager workflow controls */}
                    {(currentUser?.role === 'Facility Manager' || currentUser?.role === 'Admin') && selectedIssue.status !== 'Completed' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                        <h4 className="font-bold text-[10px] text-slate-800 uppercase tracking-wider">Technician Update Panel</h4>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleUpdateIssueStatus(selectedIssue.id, 'In Progress', 'Assigned technician initiating diagnostics.')}
                            className="bg-blue-600 text-white font-bold py-2 rounded-xl text-[10px] shadow-sm hover:bg-blue-700 transition cursor-pointer"
                            id="btn_issue_in_progress"
                          >
                            Set In Progress
                          </button>
                          <button
                            onClick={() => handleUpdateIssueStatus(selectedIssue.id, 'Completed', 'Maintenance accomplished successfully. Hardware reconciled.')}
                            className="bg-emerald-600 text-white font-bold py-2 rounded-xl text-[10px] shadow-sm hover:bg-emerald-700 transition cursor-pointer"
                            id="btn_issue_complete"
                          >
                            Mark Completed
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* --- STACK CARD: CHILD PROFILE DETAILS --- */}
              {selectedOrphan && (
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25 }}
                  className="absolute inset-x-0 bottom-12 top-10 bg-white rounded-t-[36px] overflow-hidden flex flex-col text-xs text-slate-800 z-40 border-t border-slate-200 shadow-2xl"
                >
                  <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Registry dossier</span>
                      <h4 className="font-extrabold text-xs text-slate-850">Child Comprehensive File</h4>
                    </div>
                    <button onClick={() => setSelectedOrphan(null)} className="p-1.5 hover:bg-slate-200/60 text-slate-500 hover:text-slate-850 rounded-xl transition">
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-lg shadow-inner">
                        {selectedOrphan.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-950">{selectedOrphan.name}</h3>
                        <span className="text-[10px] text-slate-500 font-medium">
                          Age {selectedOrphan.age} • {selectedOrphan.gender} • {selectedOrphan.classLevel}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="p-3.5 bg-red-50/50 rounded-xl border border-red-100">
                        <h4 className="font-bold text-[10px] text-red-700 uppercase flex items-center space-x-1.5">
                          <HeartPulse size={12} />
                          <span>Medical Records</span>
                        </h4>
                        <p className="text-[11px] text-red-900 mt-1 leading-relaxed">{selectedOrphan.medicalRecord}</p>
                      </div>

                      <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
                        <h4 className="font-bold text-[10px] text-blue-700 uppercase flex items-center space-x-1.5">
                          <GraduationCap size={12} />
                          <span>School Performance Summary</span>
                        </h4>
                        <p className="text-[11px] text-blue-900 mt-1 leading-relaxed">{selectedOrphan.schoolPerformance}</p>
                      </div>
                    </div>

                    {/* Today's Attendance Sheet toggle for Teachers */}
                    {(currentUser?.role === 'Teacher' || currentUser?.role === 'Admin') && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <h4 className="font-bold text-[10px] text-slate-850 uppercase tracking-wider">Today's Attendance Sheet</h4>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            onClick={() => handleUpdateOrphan(selectedOrphan.id, { attendanceStatus: 'Present' })}
                            className="bg-emerald-600 text-white font-bold py-2 rounded-xl text-[9px] shadow-sm hover:bg-emerald-700 transition cursor-pointer"
                            id="btn_attendance_present"
                          >
                            Present
                          </button>
                          <button
                            onClick={() => handleUpdateOrphan(selectedOrphan.id, { attendanceStatus: 'Late' })}
                            className="bg-amber-500 text-white font-bold py-2 rounded-xl text-[9px] shadow-sm hover:bg-amber-600 transition cursor-pointer"
                            id="btn_attendance_late"
                          >
                            Late
                          </button>
                          <button
                            onClick={() => handleUpdateOrphan(selectedOrphan.id, { attendanceStatus: 'Absent' })}
                            className="bg-red-600 text-white font-bold py-2 rounded-xl text-[9px] shadow-sm hover:bg-red-700 transition cursor-pointer"
                            id="btn_attendance_absent"
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Teacher educational development notes log */}
                    <div className="space-y-2">
                      <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wide">Educational Development Logs</h4>
                      
                      {/* Form to submit educational note */}
                      {(currentUser?.role === 'Teacher' || currentUser?.role === 'Admin') && (
                        <div className="space-y-2">
                          <textarea
                            placeholder="Add development or behavioral logs..."
                            value={orphanNewNote}
                            onChange={(e) => setOrphanNewNote(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-2.5 text-[11px] bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                            rows={2}
                          />
                          <div className="flex space-x-2">
                            <input 
                              type="text" 
                              placeholder="Update grade (e.g. Scored 90%)"
                              value={orphanNewGrade}
                              onChange={(e) => setOrphanNewGrade(e.target.value)}
                              className="border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] flex-1 focus:outline-none focus:border-blue-600 transition"
                            />
                            <button
                              onClick={() => {
                                handleUpdateOrphan(selectedOrphan.id, { 
                                  noteText: orphanNewNote || undefined, 
                                  newGrade: orphanNewGrade || undefined 
                                });
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-1.5 rounded-xl text-[10px] transition cursor-pointer shadow-sm"
                              id="btn_orphan_add_log"
                            >
                              Log Entry
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2 max-h-[150px] overflow-y-auto">
                        {selectedOrphan.notes.map((note, idx) => (
                          <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] leading-relaxed">
                            <p className="text-slate-700">{note.note}</p>
                            <span className="block text-[9px] text-slate-400 mt-1 font-medium">
                              By {note.author} on {new Date(note.date).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* --- STACK CARD: INVENTORY ITEM DETAIL & LOGGING --- */}
              {selectedInventory && (
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25 }}
                  className="absolute inset-x-0 bottom-12 top-10 bg-white rounded-t-[36px] overflow-hidden flex flex-col text-xs text-slate-800 z-40 border-t border-slate-200 shadow-2xl"
                >
                  <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Supplies inventory</span>
                      <h4 className="font-extrabold text-xs text-slate-850">Commodity Specifications</h4>
                    </div>
                    <button onClick={() => setSelectedInventory(null)} className="p-1.5 hover:bg-slate-200/60 text-slate-500 hover:text-slate-850 rounded-xl transition">
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-950">{selectedInventory.name}</h3>
                        <span className="text-[10px] text-slate-500 mt-0.5 block font-medium">{selectedInventory.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-slate-950 block leading-none">{selectedInventory.quantity}</span>
                        <span className="block text-[8px] text-slate-400 uppercase font-medium mt-1">Available Units</span>
                      </div>
                    </div>

                    {/* Stock Transaction update sheet */}
                    {(currentUser?.role === 'Store Manager' || currentUser?.role === 'Admin') && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                        <h4 className="font-bold text-[10px] text-slate-800 uppercase tracking-wide">Stock Reconcile / audit</h4>
                        
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[9px] font-bold text-slate-500 block mb-1">Transaction Quantity</label>
                            <input 
                              type="number" 
                              placeholder="20"
                              value={stockQtyChange}
                              onChange={(e) => setStockQtyChange(e.target.value)}
                              className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-[11px] focus:outline-none focus:border-blue-600 transition"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-500 block mb-1">Transaction Memo</label>
                            <input 
                              type="text" 
                              placeholder="Donation/Kitchen"
                              value={stockNote}
                              onChange={(e) => setStockNote(e.target.value)}
                              className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-[11px] focus:outline-none focus:border-blue-600 transition"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => {
                              if (!stockQtyChange) return;
                              handleUpdateInventoryStock(selectedInventory.id, 'stock_in', Number(stockQtyChange), stockNote);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-[10px] shadow-sm transition cursor-pointer"
                            id="btn_stock_in"
                          >
                            Stock In (+)
                          </button>
                          <button
                            onClick={() => {
                              if (!stockQtyChange) return;
                              handleUpdateInventoryStock(selectedInventory.id, 'stock_out', Number(stockQtyChange), stockNote);
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-[10px] shadow-sm transition cursor-pointer"
                            id="btn_stock_out"
                          >
                            Stock Out (-)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Audit History trail */}
                    <div className="space-y-2">
                      <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wide">Stock audit trail log</h4>
                      <div className="space-y-2 max-h-[180px] overflow-y-auto">
                        {selectedInventory.history.map((log, idx) => (
                          <div key={idx} className="bg-slate-50 p-3 rounded-xl text-[10px] leading-relaxed border border-slate-200 border-l-4 border-l-blue-500">
                            <div className="flex justify-between items-center text-[9px] text-slate-400 font-medium">
                              <span>{new Date(log.date).toLocaleDateString()}</span>
                              <span className="font-bold uppercase text-blue-600">{log.action.replace('_', ' ')}</span>
                            </div>
                            <p className="font-bold text-slate-800 mt-1">{log.note}</p>
                            <span className="block text-slate-400 font-medium mt-0.5">
                              Qty changed: {log.quantityChanged > 0 ? `+${log.quantityChanged}` : log.quantityChanged} • End quantity: {log.currentQuantity} • By {log.user}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delete Supply from index */}
                    {(currentUser?.role === 'Store Manager' || currentUser?.role === 'Admin') && (
                      <button
                        onClick={() => handleDeleteInventoryItem(selectedInventory.id)}
                        className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2 rounded-xl text-[10px] flex items-center justify-center space-x-1 border border-red-200 mt-2 transition cursor-pointer"
                        id="btn_delete_inventory_item"
                      >
                        <Trash2 size={12} />
                        <span>Remove Item Catalog Index</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* --- SIMULATED MODAL DIALOGS OVERLAY (React Native style) --- */}
            
            {/* Create Issue Modal */}
            <AnimatePresence>
              {showAddIssueModal && (
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 select-none font-sans">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white rounded-2xl w-full max-w-[310px] p-5 text-slate-800 text-xs shadow-2xl border border-slate-100 flex flex-col max-h-[90%] overflow-y-auto"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-sm text-slate-850">Log Facility Fault</h3>
                      <button onClick={() => setShowAddIssueModal(false)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition">
                        <X size={16} />
                      </button>
                    </div>

                    <form onSubmit={handleCreateIssue} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Issue Title</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Broken lock Classroom B"
                          value={newIssueTitle}
                          onChange={(e) => setNewIssueTitle(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Description</label>
                        <textarea 
                          placeholder="Please report specifics here..."
                          value={newIssueDesc}
                          onChange={(e) => setNewIssueDesc(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Location</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Dormitory Block B"
                          value={newIssueLocation}
                          onChange={(e) => setNewIssueLocation(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Priority</label>
                          <select
                            value={newIssuePriority}
                            onChange={(e) => setNewIssuePriority(e.target.value as any)}
                            className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-slate-50 text-[11px] focus:outline-none focus:border-blue-600 transition"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Category</label>
                          <select
                            value={newIssueCategory}
                            onChange={(e) => setNewIssueCategory(e.target.value as any)}
                            className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-slate-50 text-[11px] focus:outline-none focus:border-blue-600 transition"
                          >
                            <option value="door">Door / Window</option>
                            <option value="water">Water / Pipes</option>
                            <option value="toilet">Toilets</option>
                            <option value="classroom">Classrooms</option>
                            <option value="electrical">Electrical faults</option>
                            <option value="furniture">Furniture</option>
                            <option value="other">Others</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs mt-3 shadow-sm transition cursor-pointer"
                      >
                        File Request Report
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Create Orphan Modal */}
            <AnimatePresence>
              {showAddOrphanModal && (
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 select-none font-sans">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white rounded-2xl w-full max-w-[310px] p-5 text-slate-800 text-xs shadow-2xl border border-slate-100 flex flex-col max-h-[90%] overflow-y-auto"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-sm text-slate-850">Add Orphan Profile</h3>
                      <button onClick={() => setShowAddOrphanModal(false)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition">
                        <X size={16} />
                      </button>
                    </div>

                    <form onSubmit={handleCreateOrphan} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Child Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Daniel Mwangi"
                          value={newChildName}
                          onChange={(e) => setNewChildName(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Age</label>
                          <input 
                            type="number" 
                            required
                            placeholder="e.g. 9"
                            value={newChildAge}
                            onChange={(e) => setNewChildAge(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Gender</label>
                          <select
                            value={newChildGender}
                            onChange={(e) => setNewChildGender(e.target.value as any)}
                            className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-slate-50 text-[11px] focus:outline-none focus:border-blue-600 transition"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Guardian / NGO Sponsor</label>
                        <input 
                          type="text" 
                          placeholder="Amani Foundation"
                          value={newChildGuardian}
                          onChange={(e) => setNewChildGuardian(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Class Level</label>
                        <input 
                          type="text" 
                          placeholder="Grade 3"
                          value={newChildClass}
                          onChange={(e) => setNewChildClass(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Medical Record Concerns</label>
                        <input 
                          type="text" 
                          placeholder="Mild asthma; no drug allergies"
                          value={newChildMedical}
                          onChange={(e) => setNewChildMedical(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs mt-3 shadow-sm transition cursor-pointer"
                      >
                        Register Child Profile
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Create Inventory Supplies Modal */}
            <AnimatePresence>
              {showAddInventoryModal && (
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 select-none font-sans">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white rounded-2xl w-full max-w-[310px] p-5 text-slate-800 text-xs shadow-2xl border border-slate-100 flex flex-col max-h-[90%] overflow-y-auto"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-sm text-slate-850">Add Stock Commodity</h3>
                      <button onClick={() => setShowAddInventoryModal(false)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition">
                        <X size={16} />
                      </button>
                    </div>

                    <form onSubmit={handleCreateInventory} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Item Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Canned Beans (400g)"
                          value={newInvName}
                          onChange={(e) => setNewInvName(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Category</label>
                        <select
                          value={newInvCategory}
                          onChange={(e) => setNewInvCategory(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 bg-slate-50 text-[11px] focus:outline-none focus:border-blue-600 transition"
                        >
                          <option value="Food Supplies">Food Supplies</option>
                          <option value="Education Materials">Education Materials</option>
                          <option value="Medical Supplies">Medical Supplies</option>
                          <option value="Hygiene & Cleaning">Hygiene & Cleaning</option>
                          <option value="Bedding & Clothes">Bedding & Clothes</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Initial Quantity</label>
                          <input 
                            type="number" 
                            required
                            placeholder="e.g. 100"
                            value={newInvQty}
                            onChange={(e) => setNewInvQty(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Safety stock limit</label>
                          <input 
                            type="number" 
                            required
                            placeholder="e.g. 15"
                            value={newInvAlert}
                            onChange={(e) => setNewInvAlert(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Wholesale Supplier</label>
                        <input 
                          type="text" 
                          placeholder="Unity Grocers"
                          value={newInvSupplier}
                          onChange={(e) => setNewInvSupplier(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 transition text-[11px]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs mt-3 shadow-sm transition cursor-pointer"
                      >
                        Record Catalog Supplies
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>
    </div>
  );
}
