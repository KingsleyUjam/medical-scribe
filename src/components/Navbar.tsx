import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings, HelpCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img 
              src="https://d64gsuwffb70l.cloudfront.net/68ec0199b7f1540fb7e8d220_1760297479244_7024957c.webp" 
              alt="SaveDoctorsTime" 
              className="w-10 h-10 rounded-lg"
            />
            <span className="text-xl font-bold text-blue-900">SaveDoctorsTime</span>
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 font-medium">Dashboard</Link>
            <Link to="/settings" className="text-gray-700 hover:text-blue-600 flex items-center gap-1">
              <Settings className="w-4 h-4" />
              Settings
            </Link>
            <Link to="/support" className="text-gray-700 hover:text-blue-600 flex items-center gap-1">
              <HelpCircle className="w-4 h-4" />
              Support
            </Link>
            <Link to="/faq" className="text-gray-700 hover:text-blue-600 font-medium">FAQ</Link>
            {user ? (
              <>
                <Link to="/feedback" className="text-gray-700 hover:text-blue-600 flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  Feedback
                </Link>
                <button onClick={handleLogout} className="text-gray-700 hover:text-red-600 flex items-center gap-1">
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="text-gray-700 hover:text-blue-600 font-medium">Login</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
