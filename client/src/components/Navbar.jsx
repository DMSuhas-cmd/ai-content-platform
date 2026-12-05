import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Menu, CheckCircle, LogOut, ShieldCheck, Zap, GraduationCap } from 'lucide-react';
import { checkHealth } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onToggleSidebar }) => {
  const [serverStatus, setServerStatus] = useState('checking');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    let isMounted = true;
    const verifyBackend = async () => {
      try {
        await checkHealth();
        if (isMounted) setServerStatus('online');
      } catch (error) {
        if (isMounted) setServerStatus('offline');
      }
    };

    verifyBackend();
    const interval = setInterval(verifyBackend, 20000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/app':
      case '/app/dashboard':
        return 'Dashboard Overview';
      case '/app/generate':
        return 'AI Content Generator';
      case '/app/content':
        return 'My Saved Content';
      case '/app/admin':
        return 'Admin & Platform Analytics';
      default:
        return 'CopyCraft AI Workspace';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'CC';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
      {/* Left side: Hamburger + Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-slate-900 leading-none">
            {getPageTitle()}
          </h1>
          <p className="text-xs text-slate-500 mt-1 hidden sm:block">
            AI Content & Copywriting Platform • Full Project Access
          </p>
        </div>
      </div>

      {/* Right side: Unlimited Badge, API status, Profile */}
      <div className="flex items-center gap-3">
        {/* Full Access Indicator */}
        <div
          className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
          title="College project edition with unlimited generation"
        >
          <Zap className="w-3.5 h-3.5 text-emerald-600" />
          <span>Unlimited AI Access</span>
        </div>

        {/* Backend Status Indicator */}
        <div
          title={serverStatus === 'online' ? 'API & Database Active' : 'API Connecting...'}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
            serverStatus === 'online'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              serverStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          <span className="hidden sm:inline">
            {serverStatus === 'online' ? 'Online' : 'Reconnecting'}
          </span>
        </div>

        {/* Action Button to Generator */}
        <Link
          to="/app/generate"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>New Content</span>
        </Link>

        {/* User Profile & Logout */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 border-l border-slate-200 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs border border-brand-200">
              {userInitials}
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.name || 'Creator'}
              </p>
              <span className="inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                {user?.role === 'admin' ? 'Administrator' : 'Student / Creator'}
              </span>
            </div>
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
              onClick={() => setShowProfileMenu(false)}
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>

              {user?.role === 'admin' && (
                <Link
                  to="/app/admin"
                  className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              <Link
                to="/app/content"
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span>My Saved Library</span>
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
