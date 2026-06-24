import React, { useState } from 'react';
import { BookOpen, Terminal, Layers, RefreshCw, CheckCircle, Smartphone, Server, Database } from 'lucide-react';

export default function Guide() {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div className="h-full overflow-y-auto p-6 text-gray-800 bg-white space-y-8 font-sans max-w-4xl mx-auto leading-relaxed">
      {/* Title Header */}
      <div className="border-b border-gray-100 pb-5">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <BookOpen className="text-blue-600" />
          <span>Setup & Deployment Guide</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Detailed technical architecture walkthrough, local development boot directions, and production hosting paths.
        </p>
      </div>

      {/* Tech Stack Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start space-x-3">
          <Smartphone className="text-blue-600 shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-blue-900 text-sm">Mobile Frontend</h3>
            <p className="text-xs text-blue-700 mt-1">
              React Native for Android (TypeScript), React Navigation, Socket.io-client, Axios.
            </p>
          </div>
        </div>
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start space-x-3">
          <Server className="text-emerald-600 shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-emerald-900 text-sm">Backend API</h3>
            <p className="text-xs text-emerald-700 mt-1">
              Node.js & Express framework, Socket.io for WS, JSON Web Tokens (JWT), Bcrypt password hashing.
            </p>
          </div>
        </div>
        <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl flex items-start space-x-3">
          <Database className="text-purple-600 shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-purple-900 text-sm">Database Layer</h3>
            <p className="text-xs text-purple-700 mt-1">
              MongoDB / Mongoose ODM (Relational document models for child files, store items, and maintenance history).
            </p>
          </div>
        </div>
      </div>

      {/* System Architecture Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <Layers className="text-indigo-600" size={18} />
          <span>Project File Structure</span>
        </h2>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 font-mono text-xs text-gray-700 leading-normal">
          <pre>{`orphanage-management-system/
├── backend/                  # Express & Socket.io Service
│   ├── config/
│   │   └── db.js            # Mongoose MongoDB connection client
│   ├── models/              # Schema declarations
│   │   ├── User.js          # Bcrypt hash + JWT auth routines
│   │   ├── Orphan.js        # Medical, academics, and attendance logs
│   │   ├── FacilityIssue.js # Issues timeline & technician logs
│   │   ├── InventoryItem.js # Live tracking & audit updates
│   │   └── Message.js       # Saved chat messages
│   ├── routes/              # Express endpoint controllers
│   ├── server.js            # Main backend node and WebSocket hook
│   └── package.json
└── frontend/                 # React Native Mobile client
    ├── App.tsx              # Safe area + state entry point
    ├── src/
    │   ├── navigation/
    │   │   └── AppNavigator.tsx  # Role-gated BottomTab + Auth stacks
    │   └── screens/
    │       ├── LoginScreen.tsx       # Auth login interface
    │       ├── DashboardScreen.tsx   # Aggregates role actions & KPIs
    │       ├── FacilitiesScreen.tsx  # Maintenance report & workflow
    │       ├── OrphansScreen.tsx     # Student grades & attendance sheet
    │       ├── InventoryScreen.tsx   # Store catalog & audit tools
    │       └── ChatScreen.tsx        # Direct & Group live team messages
    └── package.json`}</pre>
        </div>
      </div>

      {/* Local Setup Step-by-Step */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <Terminal className="text-emerald-600" size={18} />
          <span>Local Development Boot Instructions</span>
        </h2>

        {/* Step 1 */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 flex items-center justify-center bg-gray-900 text-white rounded-full text-xs font-semibold">1</span>
            <h3 className="font-bold text-sm text-gray-900">Database Setup</h3>
          </div>
          <p className="text-xs text-gray-600 pl-7">
            Spin up a local MongoDB community server instance, or create a free sandbox cluster at <a href="https://www.mongodb.com/atlas" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">MongoDB Atlas</a>. Grab the standard connection URI.
          </p>
        </div>

        {/* Step 2 */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 flex items-center justify-center bg-gray-900 text-white rounded-full text-xs font-semibold">2</span>
            <h3 className="font-bold text-sm text-gray-900">Run the Backend API Server</h3>
          </div>
          <div className="pl-7 space-y-2">
            <p className="text-xs text-gray-600">
              Navigate to the backend directory, configure credentials inside the `.env` file, and boot the live hot-reloading development server:
            </p>
            <div className="relative group">
              <pre className="bg-gray-950 text-emerald-400 p-3 rounded-lg text-xs font-mono">
                {`cd backend\nnpm install\nnpm run dev`}
              </pre>
              <button
                onClick={() => handleCopy("cd backend\nnpm install\nnpm run dev", "step2")}
                className="absolute right-2 top-2 p-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded text-xs transition border border-gray-700"
              >
                {copiedText === "step2" ? <CheckCircle size={14} className="text-emerald-500" /> : "Copy"}
              </button>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 flex items-center justify-center bg-gray-900 text-white rounded-full text-xs font-semibold">3</span>
            <h3 className="font-bold text-sm text-gray-900">Configure & Start React Native Mobile App</h3>
          </div>
          <div className="pl-7 space-y-2">
            <p className="text-xs text-gray-600">
              Go to the frontend directory, configure the Express connection ip inside screens (replace with your developer local workstation IP address so Android phone can bridge networks), and launch the bundler:
            </p>
            <div className="relative group">
              <pre className="bg-gray-950 text-emerald-400 p-3 rounded-lg text-xs font-mono">
                {`cd frontend\nnpm install\nnpm run android`}
              </pre>
              <button
                onClick={() => handleCopy("cd frontend\nnpm install\nnpm run android", "step3")}
                className="absolute right-2 top-2 p-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded text-xs transition border border-gray-700"
              >
                {copiedText === "step3" ? <CheckCircle size={14} className="text-emerald-500" /> : "Copy"}
              </button>
            </div>
            <p className="text-[10px] text-amber-600 font-semibold bg-amber-50 p-2.5 rounded border border-amber-100 leading-normal">
              Note: When connecting physical Android devices, verify they are in the exact same WiFi network as your dev laptop. You can also bridge port 5000 using ADB reverse commands: "adb reverse tcp:5000 tcp:5000".
            </p>
          </div>
        </div>
      </div>

      {/* Production Deployment Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <RefreshCw className="text-blue-600" size={18} />
          <span>Production Deployment Guidance</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-100 rounded-xl p-4 space-y-2 bg-slate-50">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">API Backend Hosting</h3>
            <ul className="text-xs text-gray-600 space-y-1.5 list-disc pl-4">
              <li>Deploy Express to **Render**, **Heroku**, or **Google Cloud Run**.</li>
              <li>Provide stable environmental values for `MONGODB_URI` and `JWT_SECRET` via host secret dashboards.</li>
              <li>Ensure the WebSocket server correctly handles reverse proxy headers for Socket.io.</li>
            </ul>
          </div>
          <div className="border border-gray-100 rounded-xl p-4 space-y-2 bg-slate-50">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Mobile Build Compilation</h3>
            <ul className="text-xs text-gray-600 space-y-1.5 list-disc pl-4">
              <li>Utilize **Expo EAS Build** or pure native Android Studio Gradle scripts.</li>
              <li>Generate unsigned release packages with `cd android && ./gradlew assembleRelease` for ad-hoc installs.</li>
              <li>Generate fully signed Android App Bundles (AAB) with production key credentials for Google Play Store upload.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
