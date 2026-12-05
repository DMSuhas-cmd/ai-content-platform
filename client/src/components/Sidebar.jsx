import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  FolderArchive,
  ShieldCheck,
  LogOut,
  X,
  Zap,
  Globe,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    {
      name: 'Dashboard',
      path: '/app/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'AI Generator',
      path: '/app/generate',
      icon: Sparkles,
      badge: 'AI',
    },
    {
      name: 'My Content',
      path: '/app/content',
      icon: FolderArchive,
    },
  ];

  // If user is admin, add admin analytics link
  if (user?.role === 'admin') {
    navItems.push({
      name: 'Admin Panel',
      path: '/app/admin',
      icon: ShieldCheck,
      badge: 'Admin',
    });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200/80">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight">CopyCraft</span>
              <span className="text-xs font-semibold text-brand-600 ml-1">AI</span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-brand-500" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                      item.badge === 'Admin'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-brand-100 text-brand-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-6">
            <p className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              General
            </p>
            <Link
              to="/"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors"
            >
              <span className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-slate-400" />
                <span>Marketing Page</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom College Project Information Badge */}
        <div className="p-4 border-t border-slate-200/80 space-y-3">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-brand-50 to-indigo-50/60 border border-brand-100">
            <div className="flex items-center gap-2 mb-1.5">
              <GraduationCap className="w-4 h-4 text-brand-600" />
              <span className="text-xs font-bold text-brand-900">College Project Edition</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed mb-2">
              Full features unlocked. Unlimited AI generation with zero subscription paywalls.
            </p>
            <div className="flex items-center gap-1.5 text-[10px] text-brand-700 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Full Access Unlocked</span>
            </div>
          </div>

          {/* User Signout Row */}
          <div className="flex items-center justify-between px-2 pt-1 text-xs">
            <span className="text-slate-500 truncate max-w-[140px] font-medium">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-600 transition-colors p-1"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
