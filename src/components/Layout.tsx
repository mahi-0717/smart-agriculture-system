import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Sprout, Droplets, LogOut, Settings, Menu, X, Leaf, Bell, Map } from 'lucide-react';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

export default function Layout() {
  const { user, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Command Center' },
    { path: '/crops', icon: Sprout, label: 'Flora Database' },
    { path: '/irrigation', icon: Droplets, label: 'Hydro-Control' },
    { path: '/land', icon: Map, label: 'Terra Matrix' },
  ];

  return (
    <div className="flex min-h-screen bg-[#050505] text-gray-100 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -300 }}
        animate={{ x: sidebarOpen ? 0 : (window.innerWidth >= 1024 ? 0 : -300) }}
        className={clsx(
          "fixed lg:sticky top-0 h-screen w-72 glass-card border-r border-t-0 border-b-0 border-l-0 border-white/10 flex flex-col z-50 transition-transform duration-300",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center shadow-[0_0_20px_rgba(45,212,191,0.5)]">
              <Leaf size={24} className="text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-white">NEXUS<span className="text-teal-400">AG</span></h1>
              <p className="text-[10px] text-teal-500/80 font-mono tracking-widest uppercase mt-[-4px]">System v2.4.0</p>
            </div>
          </div>
          <button className="lg:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="glass p-4 rounded-2xl border border-white/5 mb-8">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Operator</p>
            <p className="text-sm font-bold text-white truncate">{user?.name || 'Admin User'}</p>
            <p className="text-xs font-mono text-teal-400 truncate">{user?.farmName || 'Sector 7G'}</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => clsx(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 font-medium group relative overflow-hidden",
                  isActive 
                    ? "bg-teal-500/10 text-teal-400 border border-teal-500/20" 
                    : "text-gray-400 hover:bg-white/5 hover:text-white border border-transparent"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeTab" 
                    className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-transparent opacity-50"
                  />
                )}
                <item.icon size={20} className={clsx("relative z-10", isActive ? "text-teal-400" : "group-hover:text-teal-400 transition-colors")} />
                <span className="relative z-10 tracking-wide">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 mt-auto">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-bold group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            Terminate Session
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen relative max-w-full">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 md:px-10 sticky top-0 z-30 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5">
          <button 
            className="lg:hidden p-2 rounded-lg bg-white/5 text-gray-300 hover:text-white border border-white/10"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex-1 flex justify-end items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold tracking-widest uppercase">Link Stable</span>
            </div>
            
            <button className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#050505]" />
            </button>
            
            <button className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Dynamic Outlet */}
        <div className="flex-1 overflow-x-hidden relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
