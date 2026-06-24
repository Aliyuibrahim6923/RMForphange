import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Database, User, FacilityIssue, Orphan, InventoryItem, Message } from './src/db.js';

// Helper to generate IDs
const genId = (prefix: string) => `${prefix}_${Math.random().toString(36).substr(2, 9)}`;

// Real-time client listeners for Server-Sent Events (SSE)
let sseClients: Response[] = [];

function broadcastSSE(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((client) => {
    try {
      client.write(payload);
    } catch (e) {
      // Clean up failed client
    }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API ROUTES ---

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    const db = Database.get();
    const user = db.users.find(u => u.email === email && u.passwordHash === password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return user with a mock token (safe for demo, easy to read)
    const token = `jwt_mock_token_${user.id}_${Date.now()}`;
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        contact: user.contact
      }
    });
  });

  // Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, role, contact } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const db = Database.get();
    if (db.users.some(u => u.email === email)) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const newUser: User = {
      id: genId('usr'),
      name,
      email,
      role,
      contact: contact || '',
      avatar: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1534528741775-53994a69daeb' : '1507003211169-0a1dd7228f2d'}?auto=format&fit=crop&w=150&h=150&q=80`,
      passwordHash: password // Mock hashing for demo
    };

    Database.update((state) => {
      state.users.push(newUser);
    });

    const token = `jwt_mock_token_${newUser.id}_${Date.now()}`;
    res.json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar,
        contact: newUser.contact
      }
    });
  });

  // Get current users for chat listing
  app.get('/api/auth/users', (req: Request, res: Response) => {
    const db = Database.get();
    const usersList = db.users.map(u => ({
      id: u.id,
      name: u.name,
      role: u.role,
      avatar: u.avatar,
      contact: u.contact
    }));
    res.json(usersList);
  });

  // Update profile
  app.post('/api/auth/update', (req: Request, res: Response) => {
    const { id, name, contact, password } = req.body;
    if (!id) return res.status(400).json({ error: 'User ID is required' });

    let updatedUser: User | null = null;
    Database.update((state) => {
      const user = state.users.find(u => u.id === id);
      if (user) {
        if (name) user.name = name;
        if (contact) user.contact = contact;
        if (password) user.passwordHash = password;
        updatedUser = user;
      }
    });

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: (updatedUser as User).id,
      name: (updatedUser as User).name,
      email: (updatedUser as User).email,
      role: (updatedUser as User).role,
      avatar: (updatedUser as User).avatar,
      contact: (updatedUser as User).contact
    });
  });

  // Facilities Log: Get all issues
  app.get('/api/facilities/issues', (req: Request, res: Response) => {
    const db = Database.get();
    res.json(db.issues);
  });

  // Facilities Log: Submit new issue
  app.post('/api/facilities/issues', (req: Request, res: Response) => {
    const { title, description, location, priority, category, reportedBy, reportedByName } = req.body;

    if (!title || !location || !priority || !category || !reportedBy) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const newIssue: FacilityIssue = {
      id: genId('iss'),
      title,
      description: description || '',
      location,
      priority,
      category,
      status: 'Pending',
      reportedBy,
      reportedByName: reportedByName || 'Staff Member',
      timestamp: new Date().toISOString(),
      repairHistory: [
        {
          status: 'Pending',
          notes: 'Issue reported to system.',
          updatedAt: new Date().toISOString(),
          updatedBy: reportedByName || 'Staff Member'
        }
      ]
    };

    Database.update((state) => {
      state.issues.unshift(newIssue);
    });

    // Notify connected UI clients
    broadcastSSE('issue_updated', newIssue);

    res.status(201).json(newIssue);
  });

  // Facilities Log: Update issue (Assign/Progress/Resolve)
  app.put('/api/facilities/issues/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, notes, assignedTo, assignedToName, updatedBy } = req.body;

    let updatedIssue: FacilityIssue | null = null;

    Database.update((state) => {
      const issue = state.issues.find(i => i.id === id);
      if (issue) {
        if (status) issue.status = status;
        if (assignedTo) {
          issue.assignedTo = assignedTo;
          issue.assignedToName = assignedToName;
        }
        
        issue.repairHistory.push({
          status: status || issue.status,
          notes: notes || 'Status updated',
          updatedAt: new Date().toISOString(),
          updatedBy: updatedBy || 'System'
        });
        
        updatedIssue = issue;
      }
    });

    if (!updatedIssue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Broadcast update
    broadcastSSE('issue_updated', updatedIssue);

    res.json(updatedIssue);
  });

  // Orphans: Get all profiles
  app.get('/api/orphans', (req: Request, res: Response) => {
    const db = Database.get();
    res.json(db.orphans);
  });

  // Orphans: Create profile
  app.post('/api/orphans', (req: Request, res: Response) => {
    const { name, age, gender, guardianName, guardianContact, medicalRecord, classLevel, schoolPerformance, assignedTeacherId } = req.body;

    if (!name || !age || !gender) {
      return res.status(400).json({ error: 'Name, age, and gender are required' });
    }

    const newChild: Orphan = {
      id: genId('ch'),
      name,
      age: Number(age),
      gender,
      guardianName: guardianName || 'No sponsor',
      guardianContact: guardianContact || '',
      medicalRecord: medicalRecord || 'Healthy',
      classLevel: classLevel || 'Nursery',
      schoolPerformance: schoolPerformance || 'Not graded yet',
      attendance: [],
      notes: [],
      assignedTeacherId: assignedTeacherId || 'usr_teacher'
    };

    Database.update((state) => {
      state.orphans.push(newChild);
    });

    broadcastSSE('orphan_updated', newChild);
    res.status(201).json(newChild);
  });

  // Orphans: Edit records (Teacher additions: grades, attendance, notes)
  app.put('/api/orphans/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { attendance, note, medicalRecord, classLevel, schoolPerformance } = req.body;

    let updatedChild: Orphan | null = null;

    Database.update((state) => {
      const child = state.orphans.find(c => c.id === id);
      if (child) {
        if (medicalRecord !== undefined) child.medicalRecord = medicalRecord;
        if (classLevel !== undefined) child.classLevel = classLevel;
        if (schoolPerformance !== undefined) child.schoolPerformance = schoolPerformance;
        
        if (attendance) {
          // Add or replace attendance record for that date
          const dateStr = attendance.date || new Date().toISOString().split('T')[0];
          const existingIdx = child.attendance.findIndex(a => a.date === dateStr);
          if (existingIdx >= 0) {
            child.attendance[existingIdx].status = attendance.status;
          } else {
            child.attendance.push({ date: dateStr, status: attendance.status });
          }
        }

        if (note) {
          child.notes.unshift({
            author: note.author || 'Teacher',
            note: note.text,
            date: new Date().toISOString()
          });
        }

        updatedChild = child;
      }
    });

    if (!updatedChild) {
      return res.status(404).json({ error: 'Child not found' });
    }

    broadcastSSE('orphan_updated', updatedChild);
    res.json(updatedChild);
  });

  // Store Inventory: Get all
  app.get('/api/inventory', (req: Request, res: Response) => {
    const db = Database.get();
    res.json(db.inventory);
  });

  // Store Inventory: Create
  app.post('/api/inventory', (req: Request, res: Response) => {
    const { name, category, quantity, minStockAlert, supplier, user } = req.body;

    if (!name || !category || quantity === undefined) {
      return res.status(400).json({ error: 'Name, category, and quantity are required' });
    }

    const newItem: InventoryItem = {
      id: genId('inv'),
      name,
      category,
      quantity: Number(quantity),
      minStockAlert: Number(minStockAlert || 5),
      supplier: supplier || 'Local wholesale',
      dateAdded: new Date().toISOString(),
      history: [
        {
          action: 'add',
          quantityChanged: Number(quantity),
          previousQuantity: 0,
          currentQuantity: Number(quantity),
          note: 'Initial inventory item cataloging',
          date: new Date().toISOString(),
          user: user || 'Store Manager'
        }
      ]
    };

    Database.update((state) => {
      state.inventory.push(newItem);
    });

    broadcastSSE('inventory_updated', newItem);
    res.status(201).json(newItem);
  });

  // Store Inventory: Update stock (In/Out/Details)
  app.put('/api/inventory/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { action, quantityChange, name, category, minStockAlert, supplier, note, user } = req.body;

    let updatedItem: InventoryItem | null = null;

    Database.update((state) => {
      const item = state.inventory.find(i => i.id === id);
      if (item) {
        const prevQty = item.quantity;

        if (action === 'stock_in') {
          item.quantity += Number(quantityChange);
          item.history.unshift({
            action: 'stock_in',
            quantityChanged: Number(quantityChange),
            previousQuantity: prevQty,
            currentQuantity: item.quantity,
            note: note || 'Stock replenishment',
            date: new Date().toISOString(),
            user: user || 'Store Manager'
          });
        } else if (action === 'stock_out') {
          item.quantity = Math.max(0, item.quantity - Number(quantityChange));
          item.history.unshift({
            action: 'stock_out',
            quantityChanged: Number(quantityChange),
            previousQuantity: prevQty,
            currentQuantity: item.quantity,
            note: note || 'Stock distribution',
            date: new Date().toISOString(),
            user: user || 'Store Manager'
          });
        } else {
          // General edit
          if (name) item.name = name;
          if (category) item.category = category;
          if (minStockAlert !== undefined) item.minStockAlert = Number(minStockAlert);
          if (supplier) item.supplier = supplier;

          item.history.unshift({
            action: 'edit',
            quantityChanged: 0,
            previousQuantity: prevQty,
            currentQuantity: item.quantity,
            note: note || 'Item specifications updated',
            date: new Date().toISOString(),
            user: user || 'Store Manager'
          });
        }

        updatedItem = item;
      }
    });

    if (!updatedItem) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    broadcastSSE('inventory_updated', updatedItem);
    res.json(updatedItem);
  });

  // Store Inventory: Delete
  app.delete('/api/inventory/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    let found = false;

    Database.update((state) => {
      const idx = state.inventory.findIndex(i => i.id === id);
      if (idx >= 0) {
        state.inventory.splice(idx, 1);
        found = true;
      }
    });

    if (!found) {
      return res.status(404).json({ error: 'Item not found' });
    }

    broadcastSSE('inventory_deleted', { id });
    res.json({ success: true });
  });

  // Chat: Get historical messages
  app.get('/api/chat/messages', (req: Request, res: Response) => {
    const db = Database.get();
    res.json(db.messages);
  });

  // Chat: Send message
  app.post('/api/chat/messages', (req: Request, res: Response) => {
    const { senderId, senderName, senderRole, recipientId, content } = req.body;

    if (!senderId || !recipientId || !content) {
      return res.status(400).json({ error: 'Sender, recipient, and content are required' });
    }

    const newMessage: Message = {
      id: genId('msg'),
      senderId,
      senderName: senderName || 'Staff Member',
      senderRole: senderRole || 'Staff',
      recipientId,
      content,
      timestamp: new Date().toISOString(),
      readBy: [senderId]
    };

    Database.update((state) => {
      state.messages.push(newMessage);
    });

    // Real-time broadcast to all clients via SSE
    broadcastSSE('chat_message', newMessage);

    res.status(201).json(newMessage);
  });

  // SSE real-time connection endpoint
  app.get('/api/chat/stream', (req: Request, res: Response) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    // Send immediate ping
    res.write('data: {"ping": true}\n\n');

    sseClients.push(res);

    req.on('close', () => {
      sseClients = sseClients.filter(c => c !== res);
    });
  });


  // --- VITE DEV / PRODUCTION MIDDLEWARE ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
