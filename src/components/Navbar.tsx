import React from 'react';
import { Bell, LogOut, User } from 'lucide-react';
import { Notification } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  activeView: 'auctions' | 'sell' | 'history' | 'support';
  onViewChange: (view: 'auctions' | 'sell' | 'history' | 'support') => void;
  onLogout: () => void;
  userName: string;
}

const TABS = [
  { id: 'auctions', label: 'Subastas' },
  { id: 'sell', label: 'Vender' },
  { id: 'history', label: 'Historial' },
  { id: 'support', label: 'Soporte' },
] as const;

export default function Navbar({ notifications, activeView, onViewChange, onLogout, userName }: NavbarProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="sticky top-0 z-50 bg-stone-900 border-b border-stone-800 h-16">
      <div className="max-w-[1440px] mx-auto h-full px-8 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <motion.h1 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="text-2xl font-serif italic text-white tracking-tight cursor-pointer"
            onClick={() => onViewChange('auctions')}
          >
            IRON<span className="text-amber-500 font-sans not-italic text-sm ml-1 uppercase tracking-widest font-black">Xchange</span>
          </motion.h1>
          
          {/* Navigation Tabs */}
          <div className="hidden md:flex items-center gap-6 text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 relative h-full">
            {TABS.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => onViewChange(tab.id)}
                className={`relative h-16 px-1 flex items-center transition-colors ${activeView === tab.id ? 'text-white' : 'hover:text-stone-300'}`}
              >
                {tab.label}
                {activeView === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-6">
          {/* Notifications */}
          <div className="relative">
            <motion.div 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 transition-all relative rounded-lg cursor-pointer ${
                unreadCount > 0 ? 'text-amber-500 bg-amber-500/10' : 'text-stone-400 hover:bg-stone-800'
              }`}
            >
              <Bell size={20} strokeWidth={2} />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]" 
                  />
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          <div className="flex items-center gap-3 pl-6 border-l border-stone-800">
            <div className="flex flex-col items-end mr-1">
              <span className="text-[10px] text-white font-black uppercase tracking-widest">{userName}</span>
              <span className="text-[8px] text-stone-500 font-bold uppercase tracking-tighter">Premium Vendor</span>
            </div>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-9 h-9 rounded-xl bg-stone-800 border border-stone-700 flex items-center justify-center text-[11px] font-black text-amber-500 cursor-pointer hover:border-amber-500/50 transition-all shadow-lg group"
            >
              <User size={16} className="text-stone-500 group-hover:text-white transition-colors" />
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.1, color: '#fff' }}
              whileTap={{ scale: 0.9 }}
              onClick={onLogout}
              className="p-2 text-stone-500 transition-colors hover:bg-stone-800 rounded-lg group"
              title="Cerrar Sesión"
            >
              <LogOut size={18} strokeWidth={2} className="group-hover:translate-x-0.5 transition-transform" />
            </motion.button>
          </div>
        </div>
      </div>
    </nav>
  );
}
