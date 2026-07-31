import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import TakeExam from './pages/TakeExam';
import Result from './pages/Result';

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors theme="dark" closeButton />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin"
          element={<ProtectedRoute allowedRole="ADMIN"><AdminDashboard /></ProtectedRoute>}
        />
        <Route
          path="/student"
          element={<ProtectedRoute allowedRole="STUDENT"><StudentDashboard /></ProtectedRoute>}
        />
        <Route
          path="/take-exam/:attemptId"
          element={<ProtectedRoute allowedRole="STUDENT"><TakeExam /></ProtectedRoute>}
        />
        <Route
          path="/result/:attemptId"
          element={<ProtectedRoute><Result /></ProtectedRoute>}
        />
        <Route path="*" element={<Login />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;