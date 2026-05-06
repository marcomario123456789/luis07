import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { Notification } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface NotificationProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationSystem({ notifications, onMarkAsRead, isOpen, onClose }: NotificationProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 max-h-[400px] overflow-hidden bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 flex flex-col"
          >
            <div className="p-4 border-bottom border-slate-700 flex justify-between items-center bg-slate-800/50">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                <Bell size={18} className="text-amber-400" />
                Notificaciones
              </h3>
              {notifications.some(n => !n.read) && (
                <span className="bg-amber-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Nuevas
                </span>
              )}
            </div>
            
            <motion.div 
              className="overflow-y-auto flex-1"
              variants={{
                show: {
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
              initial="hidden"
              animate="show"
            >
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <Info className="mx-auto mb-2 opacity-50" size={32} />
                  <p className="text-sm">No tienes notificaciones</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    variants={{
                      hidden: { x: 20, opacity: 0 },
                      show: { x: 0, opacity: 1 }
                    }}
                    onClick={() => onMarkAsRead(n.id)}
                    className={`p-4 border-b border-slate-800 hover:bg-slate-800 transition-colors cursor-pointer relative ${!n.read ? 'bg-amber-400/5' : ''}`}
                  >
                    {!n.read && (
                      <div className="absolute top-4 left-2 w-1.5 h-1.5 bg-amber-500 rounded-full" />
                    )}
                    <div className="flex gap-3">
                      <div className="mt-1">
                        {n.type === 'bid' && <CheckCircle2 className="text-emerald-500" size={16} />}
                        {n.type === 'outbid' && <AlertTriangle className="text-amber-500" size={16} />}
                        {n.type === 'auction_end' && <Bell className="text-blue-500" size={16} />}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm ${!n.read ? 'text-slate-100 font-medium' : 'text-slate-400'}`}>
                          {n.message}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">
                          {formatDistanceToNow(n.timestamp, { addSuffix: true, locale: es })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
