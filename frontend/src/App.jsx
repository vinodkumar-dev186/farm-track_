import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { LogOut, User as UserIcon, ShieldAlert, Sparkles, Activity, QrCode, Search, Menu, X } from 'lucide-react';

import LandingPage from './pages/LandingPage';
import DemoLogin from './pages/DemoLogin';
import TracePage from './pages/TracePage';
import ScannerPage from './pages/ScannerPage';
import FarmerDashboard from './pages/FarmerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import TransporterDashboard from './pages/TransporterDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Navigation Bar Component
function Navigation({ currentUser, logout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Hide nav on landing page or login page if we want, but having it is useful
  const isPublicTrace = location.pathname.startsWith('/trace/');

  return (
    <nav className="bg-white border-b border-earth-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 text-primary-600 font-extrabold text-2xl tracking-tight font-display">
              <span>🌱</span>
              <span className="text-earth-900">Farm<span className="text-primary-600">Trace</span></span>
            </Link>

            {/* Main Links */}
            <div className="hidden md:flex ml-10 space-x-6">
              <Link to="/" className={`text-sm font-semibold transition-colors py-2 ${location.pathname === '/' ? 'text-primary-600' : 'text-earth-600 hover:text-primary-600'}`}>
                Home
              </Link>
              <Link to="/scan" className={`text-sm font-semibold transition-colors py-2 flex items-center space-x-1 ${location.pathname === '/scan' ? 'text-primary-600' : 'text-earth-600 hover:text-primary-600'}`}>
                <QrCode className="w-4 h-4" />
                <span>Trace Product</span>
              </Link>
            </div>
          </div>

          {/* User info / Login CTA */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-primary-50 rounded-full text-xs font-semibold text-primary-700 border border-primary-100">
                  <UserIcon className="w-3.5 h-3.5 text-primary-600" />
                  <span>{currentUser.name} ({currentUser.role})</span>
                </div>
                <button
                  onClick={() => {
                    const dashboardMap = {
                      Farmer: '/dashboard/farmer',
                      Buyer: '/dashboard/buyer',
                      Transporter: '/dashboard/transporter',
                      Retailer: '/dashboard/retailer',
                      Admin: '/dashboard/admin'
                    };
                    navigate(dashboardMap[currentUser.role]);
                  }}
                  className="text-xs font-semibold bg-earth-900 text-white px-3 py-1.5 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  Dashboard
                </button>
                <button
                  onClick={logout}
                  title="Logout Session"
                  className="flex items-center justify-center p-2 text-earth-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-semibold bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center space-x-1"
              >
                <span>Enter Platform</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-earth-500 hover:text-earth-700 p-2 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-earth-200 bg-white px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-earth-700 font-medium py-2 hover:text-primary-600"
          >
            Home
          </Link>
          <Link
            to="/scan"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-earth-700 font-medium py-2 hover:text-primary-600 flex items-center space-x-2"
          >
            <QrCode className="w-4 h-4" />
            <span>Trace Product</span>
          </Link>
          
          <div className="border-t border-earth-100 pt-3">
            {currentUser ? (
              <div className="space-y-3">
                <div className="text-xs text-earth-500 font-medium">
                  Logged in as: <span className="font-semibold text-earth-800">{currentUser.name} ({currentUser.role})</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    const dashboardMap = {
                      Farmer: '/dashboard/farmer',
                      Buyer: '/dashboard/buyer',
                      Transporter: '/dashboard/transporter',
                      Retailer: '/dashboard/retailer',
                      Admin: '/dashboard/admin'
                    };
                    navigate(dashboardMap[currentUser.role]);
                  }}
                  className="w-full text-center bg-earth-950 text-white py-2 rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors"
                >
                  My Dashboard
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-center border border-red-200 text-red-600 py-2 rounded-lg font-medium text-sm hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center bg-primary-600 text-white py-2 rounded-lg font-medium text-sm hover:bg-primary-700"
              >
                Enter Platform
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

// Protected Route Guard
function ProtectedRoute({ children, allowedRole, currentUser }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    // Redirect admin to admin dashboard, and others to landing page or login
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('farmtrace_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginUser = (user) => {
    localStorage.setItem('farmtrace_user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const logoutUser = () => {
    localStorage.removeItem('farmtrace_user');
    setCurrentUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-earth-50 flex flex-col font-sans">
        <Navigation currentUser={currentUser} logout={logoutUser} />

        <div className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<DemoLogin onLogin={loginUser} currentUser={currentUser} />} />
            <Route path="/trace/:batchId" element={<TracePage />} />
            <Route path="/scan" element={<ScannerPage />} />

            {/* Protected Role Routes */}
            <Route
              path="/dashboard/farmer"
              element={
                <ProtectedRoute allowedRole="Farmer" currentUser={currentUser}>
                  <FarmerDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/buyer"
              element={
                <ProtectedRoute allowedRole="Buyer" currentUser={currentUser}>
                  <BuyerDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/transporter"
              element={
                <ProtectedRoute allowedRole="Transporter" currentUser={currentUser}>
                  <TransporterDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/retailer"
              element={
                <ProtectedRoute allowedRole="Retailer" currentUser={currentUser}>
                  <RetailerDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute allowedRole="Admin" currentUser={currentUser}>
                  <AdminDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="bg-earth-900 text-earth-400 py-8 border-t border-earth-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🌱</span>
              <span className="font-semibold text-white">FarmTrace</span>
              <span>— From Farm to Market. Verified at Every Step.</span>
            </div>
            <div>
              <p>&copy; {new Date().getFullYear()} FarmTrace. All rights reserved. Hackathon MVP.</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
