import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import FileViewer from './pages/FileViewer';
import DeniedAccess from './pages/DeniedAccess';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

const AppRoutes = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  return (
    <Routes>
      <Route path="/" element={<Login setToken={setToken} />} />
      <Route path="/preview" element={<FileViewer token={token} setToken={setToken} />} />
      <Route path="/admin-dashboard" element={<AdminDashboard token={token} />} />
      <Route path="/denied" element={<DeniedAccess />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
};

const NotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-gray-100">
      <h1 className="text-3xl font-bold">404 - Halaman Tidak Ditemukan</h1>
    </div>
  );
};

export default App;