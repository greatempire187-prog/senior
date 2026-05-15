import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './domains/auth/Login';
import Register from './domains/auth/Register';
import AddNotice from './domains/notices/AddNotice';
import Certificates from './domains/certificates/Certificates';
import Dashboard from './domains/dashboard/Dashboard';
import NoticeList from './domains/notices/NoticeList';
import StudentList from './domains/students/StudentList';
import AddStudent from './domains/students/AddStudent';
import AppLayout from './components/AppLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }
  return <>{children}</>;
}

const App: React.FC = () => {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/register" element={<Register />} />

      {/* Protected routes wrapped in the nav layout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/app/notices" element={<NoticeList />} />
        <Route path="/app/notices/add" element={<AddNotice />} />
        <Route path="/app/students" element={<StudentList />} />
        <Route path="/app/students/add" element={<AddStudent />} />
        <Route path="/app/certificates" element={<Certificates />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;