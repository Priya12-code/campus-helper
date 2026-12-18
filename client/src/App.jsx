import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import Complaints from './pages/Complaints';

// Temporary page. We replace these one by one on Days 11 to 14.
function ComingSoon({ title }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
      <h1 className="text-xl font-bold text-slate-800">{title}</h1>
      <p className="text-slate-500 mt-2">Coming soon 🚧</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
         <Route path="/timetable" element={<Timetable />} />
          <Route path="/notes" element={<ComingSoon title="Notes" />} />
          <Route path="/complaints" element={<Complaints />} />
          <Route path="/notices" element={<ComingSoon title="Notices" />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <ComingSoon title="Admin" />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}