export interface SourceFile {
  name: string;
  language: string;
  path: string;
  content: string;
}

export interface FolderNode {
  name: string;
  files: SourceFile[];
  subfolders?: FolderNode[];
}

export const CODEBASE_FILES: FolderNode[] = [
  {
    name: "backend",
    files: [
      {
        name: "package.json",
        language: "json",
        path: "backend/package.json",
        content: `{
  "name": "orphanage-management-backend",
  "version": "1.0.0",
  "description": "Express.js & MongoDB Full-Stack Backend for Facility, Resource and Child Records Management",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.2.0",
    "socket.io": "^4.7.4"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}`
      },
      {
        name: ".env",
        language: "env",
        path: "backend/.env",
        content: `PORT=5000
MONGODB_URI=mongodb+srv://admin:securepassword@cluster0.mongodb.net/orphanage_db?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_session_jwt_key_987241`
      },
      {
        name: "server.js",
        language: "javascript",
        path: "backend/server.js",
        content: `const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with CORS
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Successfully connected to MongoDB.'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Attach socket io to requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Models Import
const Message = require('./models/Message');

// Socket.io Connection Logic
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join user to their private room for one-to-one messaging
  socket.on('join_user_room', (userId) => {
    socket.join(userId);
    console.log(\`User joined private room: \${userId}\`);
  });

  // Join shared team room (group chat)
  socket.on('join_group_room', () => {
    socket.join('group');
    console.log('User joined main group room.');
  });

  // Handle incoming message
  socket.on('send_message', async (data) => {
    const { senderId, senderName, senderRole, recipientId, content } = data;
    
    try {
      const newMessage = new Message({
        senderId,
        senderName,
        senderRole,
        recipientId,
        content,
        timestamp: new Date()
      });
      await newMessage.save();

      // Broadcast to specific recipient or group
      if (recipientId === 'group') {
        io.to('group').emit('receive_message', newMessage);
      } else {
        // Send to recipient's private room and echo to sender
        io.to(recipientId).to(senderId).emit('receive_message', newMessage);
      }
    } catch (err) {
      console.error('Socket message save error:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Routes Registration
app.use('/api/auth', require('./routes/auth'));
app.use('/api/facilities', require('./routes/facilities'));
app.use('/api/orphans', require('./routes/orphans'));
app.use('/api/inventory', require('./routes/inventory'));

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong server-side!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(\`Backend API & Real-Time Server running on port \${PORT}\`);
});`
      }
    ],
    subfolders: [
      {
        name: "models",
        files: [
          {
            name: "User.js",
            language: "javascript",
            path: "backend/models/User.js",
            content: `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [
      /^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false // Exclude from standard queries
  },
  role: {
    type: String,
    enum: ['Admin', 'Facility Manager', 'Teacher', 'Store Manager'],
    required: [true, 'Please assign a role']
  },
  contact: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'
  }
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match typed password to hashed DB password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Sign JWT token
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = mongoose.model('User', UserSchema);`
          },
          {
            name: "FacilityIssue.js",
            language: "javascript",
            path: "backend/models/FacilityIssue.js",
            content: `const mongoose = require('mongoose');

const RepairLogSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    required: true
  },
  notes: {
    type: String,
    required: true
  },
  updatedBy: {
    type: String,
    required: true
  }
}, { timestamps: true });

const FacilityIssueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide an issue title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide issue description']
  },
  location: {
    type: String,
    required: [true, 'Please specify the facility location']
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  category: {
    type: String,
    enum: ['door', 'water', 'toilet', 'classroom', 'electrical', 'furniture', 'other'],
    required: true
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reportedByName: {
    type: String,
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedToName: {
    type: String,
    default: ''
  },
  repairHistory: [RepairLogSchema]
}, { timestamps: true });

module.exports = mongoose.model('FacilityIssue', FacilityIssueSchema);`
          },
          {
            name: "Orphan.js",
            language: "javascript",
            path: "backend/models/Orphan.js",
            content: `const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  date: {
    type: String, // YYYY-MM-DD
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Late'],
    required: true
  }
});

const TeacherNoteSchema = new mongoose.Schema({
  author: {
    type: String,
    required: true
  },
  note: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const OrphanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide the child name'],
    trim: true
  },
  age: {
    type: Number,
    required: [true, 'Please provide child age']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  guardianName: {
    type: String,
    default: 'Sponsor/NGO'
  },
  guardianContact: {
    type: String,
    default: ''
  },
  medicalRecord: {
    type: String,
    default: 'Healthy. No special drug requirements reported.'
  },
  classLevel: {
    type: String,
    required: [true, 'Please specify child academic class grade']
  },
  schoolPerformance: {
    type: String,
    default: 'Good. Regular report logging active.'
  },
  attendance: [AttendanceSchema],
  notes: [TeacherNoteSchema],
  assignedTeacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Orphan', OrphanSchema);`
          },
          {
            name: "InventoryItem.js",
            language: "javascript",
            path: "backend/models/InventoryItem.js",
            content: `const mongoose = require('mongoose');

const InventoryHistorySchema = new mongoose.Schema({
  action: {
    type: String,
    enum: ['add', 'edit', 'stock_in', 'stock_out', 'delete'],
    required: true
  },
  quantityChanged: {
    type: Number,
    required: true
  },
  previousQuantity: {
    type: Number,
    required: true
  },
  currentQuantity: {
    type: Number,
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  user: {
    type: String,
    required: true
  }
}, { timestamps: true });

const InventoryItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide item name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please specify inventory category']
  },
  quantity: {
    type: Number,
    required: [true, 'Please specify quantity'],
    min: [0, 'Quantity cannot be negative']
  },
  minStockAlert: {
    type: Number,
    default: 5
  },
  supplier: {
    type: String,
    default: ''
  },
  history: [InventoryHistorySchema]
}, { timestamps: true });

module.exports = mongoose.model('InventoryItem', InventoryItemSchema);`
          },
          {
            name: "Message.js",
            language: "javascript",
            path: "backend/models/Message.js",
            content: `const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  senderId: {
    type: String, // Matches standard user IDs
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  senderRole: {
    type: String,
    required: true
  },
  recipientId: {
    type: String, // User ID or 'group'
    required: true
  },
  content: {
    type: String,
    required: [true, 'Message content is empty']
  },
  readBy: [String]
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);`
          }
        ]
      },
      {
        name: "routes",
        files: [
          {
            name: "auth.js",
            language: "javascript",
            path: "backend/routes/auth.js",
            content: `const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to secure endpoints with JWT
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized to access this resource' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token validation failed. Session expired' });
  }
};

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password, role, contact } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = await User.create({ name, email, password, role, contact });
    const token = user.getSignedJwtToken();

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, contact: user.contact }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const token = user.getSignedJwtToken();

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, contact: user.contact }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get users listing for Chats
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select('name role contact avatar');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Profile
router.post('/update', protect, async (req, res) => {
  const { name, contact, password } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (contact) user.contact = contact;
    if (password) user.password = password; // pre-save hook will hash

    await user.save();
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      contact: user.contact
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;`
          }
        ]
      }
    ]
  },
  {
    name: "frontend",
    files: [
      {
        name: "package.json",
        language: "json",
        path: "frontend/package.json",
        content: `{
  "name": "orphanage-mobile-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "android": "react-native run-android",
    "ios": "react-native run-ios",
    "start": "react-native start"
  },
  "dependencies": {
    "@react-navigation/bottom-tabs": "^6.5.11",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/stack": "^6.3.20",
    "axios": "^1.6.7",
    "react": "18.2.0",
    "react-native": "0.73.4",
    "react-native-gesture-handler": "^2.14.0",
    "react-native-safe-area-context": "^4.8.2",
    "react-native-screens": "^3.29.0",
    "socket.io-client": "^4.7.4"
  }
}`
      },
      {
        name: "App.tsx",
        language: "typescript",
        path: "frontend/App.tsx",
        content: `import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#f3f4f6" />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}`
      }
    ],
    subfolders: [
      {
        name: "src",
        files: [],
        subfolders: [
          {
            name: "navigation",
            files: [
              {
                name: "AppNavigator.tsx",
                language: "typescript",
                path: "frontend/src/navigation/AppNavigator.tsx",
                content: `import React, { createContext, useState, useContext } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Import Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import FacilitiesScreen from '../screens/FacilitiesScreen';
import OrphansScreen from '../screens/OrphansScreen';
import InventoryScreen from '../screens/InventoryScreen';
import ChatScreen from '../screens/ChatScreen';

// Navigation Helpers
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Context for Global User State
const AuthContext = createContext<any>(null);

export const useAuth = () => useContext(AuthContext);

// Bottom tab layout customized based on roles
function TabNavigator() {
  const { user } = useAuth();

  return (
    <Tab.Navigator screenOptions={{
      tabBarActiveTintColor: '#3b82f6',
      tabBarInactiveTintColor: '#6b7280',
      headerShown: false,
      tabBarStyle: { paddingBottom: 5, height: 60 }
    }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      
      {/* Show Maintenance Logs to Admins/Facility Managers or staff reporters */}
      {(user.role === 'Admin' || user.role === 'Facility Manager') && (
        <Tab.Screen name="Facilities" component={FacilitiesScreen} />
      )}

      {/* Orphans profiles only readable by teachers/admin */}
      {(user.role === 'Admin' || user.role === 'Teacher') && (
        <Tab.Screen name="Children" component={OrphansScreen} />
      )}

      {/* Stock tracking for store managers or admins */}
      {(user.role === 'Admin' || user.role === 'Store Manager') && (
        <Tab.Screen name="Inventory" component={InventoryScreen} />
      )}

      {/* Universal chat access for staff coordinate */}
      <Tab.Screen name="Messages" component={ChatScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [user, setUser] = useState<any>(null);

  const login = (userData: any, token: string) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user === null ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Home" component={TabNavigator} />
        )}
      </Stack.Navigator>
    </AuthContext.Provider>
  );
}`
              }
            ]
          },
          {
            name: "screens",
            files: [
              {
                name: "LoginScreen.tsx",
                language: "typescript",
                path: "frontend/src/screens/LoginScreen.tsx",
                content: `import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import { useAuth } from '../navigation/AppNavigator';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      // Connect to Express Backend server
      const response = await axios.post('http://YOUR_BACKEND_IP:5000/api/auth/login', {
        email,
        password
      });

      const { user, token } = response.data;
      login(user, token);
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to authenticate. Please check server connection.';
      Alert.alert('Authentication Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Orphanage Portal</Text>
      <Text style={styles.subtitle}>Administrative and care staff gateway</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput 
          style={styles.input}
          placeholder="email@school.org"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Password</Text>
        <TextInput 
          style={styles.input}
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Log In</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#111827', textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#6b7280', marginTop: 4, marginBottom: 32, textAlign: 'center' },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, fontSize: 15, backgroundColor: '#f9fafb' },
  button: { backgroundColor: '#3b82f6', borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});`
              }
            ]
          }
        ]
      }
    ]
  }
];
