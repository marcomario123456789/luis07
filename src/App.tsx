import React, { useState, useMemo, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AuctionCard from './components/AuctionCard';
import { Category, Machinery, Notification } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, List, TrendingUp, Info, Hammer } from 'lucide-react';
import SellForm from './components/SellForm';
import HistoryView from './components/HistoryView';
import SupportView from './components/SupportView';
import Login from './components/Login';
import MachineryDetail from './components/MachineryDetail';
import ChatAssistant from './components/ChatAssistant';
import { io, Socket } from 'socket.io-client';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<{name: string, id: string} | null>(null);
  const [machineries, setMachineries] = useState<Machinery[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeView, setActiveView] = useState<'auctions' | 'sell' | 'history' | 'support'>('auctions');
  const [selectedMachine, setSelectedMachine] = useState<Machinery | null>(null);
  
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (isLoggedIn && user) {
      const socket = io();
      socketRef.current = socket;

      socket.emit('auth', user.id);

      socket.on('initial:data', (data: any[]) => {
        const formatted = data.map(m => ({
          ...m,
          endsAt: new Date(m.endsAt),
          bids: m.bids.map((b: any) => ({ ...b, timestamp: new Date(b.timestamp) }))
        }));
        setMachineries(formatted);
      });

      socket.on('bid:update', (updatedMachine: any) => {
        const formatted = {
          ...updatedMachine,
          endsAt: new Date(updatedMachine.endsAt),
          bids: updatedMachine.bids.map((b: any) => ({ ...b, timestamp: new Date(b.timestamp) }))
        };
        setMachineries(prev => prev.map(m => m.id === updatedMachine.id ? formatted : m));
        
        // Update selected machine if it's the one that was updated
        setSelectedMachine(prev => prev?.id === updatedMachine.id ? formatted : prev);
      });

      socket.on('notification:new', (notification: any) => {
        setNotifications(prev => [{
          ...notification,
          timestamp: new Date(notification.timestamp)
        }, ...prev]);
      });

      socket.on('machinery:new', (machine: any) => {
        setMachineries(prev => [{
          ...machine,
          endsAt: new Date(machine.endsAt),
          bids: []
        }, ...prev]);
        
        setNotifications(prev => [{
          id: Math.random().toString(36).substr(2, 9),
          type: 'bid',
          message: `Nueva maquinaria disponible: ${machine.brand} ${machine.model}.`,
          machineryId: machine.id,
          timestamp: new Date(),
          read: false
        }, ...prev]);
      });
      return () => {
        socket.disconnect();
      };
    }
  }, [isLoggedIn, user]);

  // Filtering logic
  const filteredMachinery = useMemo(() => {
    return machineries.filter((m) => {
      const matchesSearch = 
        m.model.toLowerCase().includes(search.toLowerCase()) || 
        m.brand.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || m.type === category;
      const matchesMinPrice = minPrice === '' || m.currentBid >= parseInt(minPrice);
      const matchesMaxPrice = maxPrice === '' || m.currentBid <= parseInt(maxPrice);
      
      return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice;
    });
  }, [machineries, search, category, minPrice, maxPrice]);

  // Handle Bidding via Socket
  const handleBid = (id: string, amount: number) => {
    if (socketRef.current && user) {
      socketRef.current.emit('bid:place', {
        machineryId: id,
        userId: user.id,
        userName: user.name,
        amount
      });

      // Optimistic Notification (optional, server can also send this)
      const machine = machineries.find(m => m.id === id);
      if (machine) {
        setNotifications(prev => [{
          id: Math.random().toString(36).substr(2, 9),
          type: 'bid',
          message: `Has pujado exitosamente por $${amount.toLocaleString()} en la ${machine.brand} ${machine.model}.`,
          machineryId: id,
          timestamp: new Date(),
          read: false
        }, ...prev]);
      }
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleAddMachinery = (newMachine: Omit<Machinery, 'id' | 'bids' | 'currentBid'>) => {
    if (socketRef.current && user) {
      socketRef.current.emit('machinery:create', newMachine);
      setActiveView('auctions');
    }
  };

  const handleLogin = (username: string) => {
    setIsLoggedIn(true);
    setUser({ name: username, id: 'user-' + Math.random().toString(36).substr(2, 5) });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setActiveView('auctions');
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col h-screen bg-stone-950 font-sans overflow-hidden">
      <Navbar 
        notifications={notifications} 
        onMarkAsRead={markNotificationAsRead}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={handleLogout}
        userName={user?.name || 'Usuario'}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          search={search}
          setSearch={setSearch}
          selectedCategory={category}
          setCategory={setCategory}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
        />

        <main className="flex-1 flex flex-col overflow-hidden bg-stone-950">
          <AnimatePresence mode="wait">
            {activeView === 'auctions' ? (
              <motion.div 
                key="auctions"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex flex-col h-full overflow-hidden"
              >
                {/* Subasta Title & Tools */}
                <div className="p-6 border-b border-stone-800 flex justify-between items-center group">
                  <h2 className="text-sm font-serif italic text-white flex items-center gap-2">
                    <Hammer size={16} className="text-amber-500 animate-bounce" style={{ animationDuration: '3s' }} />
                    Subastas de Maquinaria
                    <span className="text-stone-600 font-sans not-italic text-[10px] ml-2 font-bold uppercase tracking-widest leading-none bg-stone-900 border border-stone-800 px-2 py-1 rounded">
                      {filteredMachinery.length} Dispo.
                    </span>
                  </h2>
                  
                  <div className="flex bg-stone-900 border border-stone-800 p-0.5 rounded shadow-inner">
                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-stone-800 text-amber-400 shadow' : 'text-stone-600 hover:text-stone-400'}`}
                    >
                      <LayoutGrid size={14} />
                    </motion.button>
                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-stone-800 text-amber-400 shadow' : 'text-stone-600 hover:text-stone-400'}`}
                    >
                      <List size={14} />
                    </motion.button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                  <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3' : 'grid-cols-1'}`}>
                    <AnimatePresence mode="popLayout">
                      {filteredMachinery.length === 0 ? (
                        <motion.div 
                          key="no-results"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="col-span-full py-32 text-center"
                        >
                          <Info size={48} className="text-stone-800 mx-auto mb-4" />
                          <h3 className="text-xl font-serif italic text-white mb-2">Sin resultados</h3>
                          <p className="text-stone-600 text-sm max-w-xs mx-auto mb-6">Ajusta los filtros para encontrar lo que buscas.</p>
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setSearch('');
                              setCategory('All');
                              setMinPrice('');
                              setMaxPrice('');
                            }}
                            className="text-amber-500 text-[10px] uppercase font-black tracking-widest underline underline-offset-8 decoration-stone-800 hover:decoration-amber-500 transition-all"
                          >
                            Limpiar Filtros
                          </motion.button>
                        </motion.div>
                      ) : (
                        filteredMachinery.map((m: Machinery) => (
                          <AuctionCard 
                            key={m.id} 
                            machinery={m} 
                            onBid={handleBid} 
                            onClick={setSelectedMachine}
                          />
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ) : activeView === 'sell' ? (
              <motion.div 
                key="sell"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1 overflow-y-auto p-8 scrollbar-hide"
              >
                <div className="max-w-3xl mx-auto">
                  <div className="mb-8">
                    <h2 className="text-3xl font-serif italic text-white mb-2">Publicar Maquinaria</h2>
                    <p className="text-stone-500 font-medium">Completa los detalles para iniciar tu subasta industrial.</p>
                  </div>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-stone-900 border border-stone-800 p-10 rounded-2xl shadow-2xl relative overflow-hidden"
                  >
                    <SellForm onSubmit={handleAddMachinery} onCancel={() => setActiveView('auctions')} />
                  </motion.div>
                </div>
              </motion.div>
            ) : activeView === 'history' ? (
              <motion.div 
                key="history"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", damping: 20, stiffness: 100 }}
                className="flex-1 overflow-y-auto p-12 scrollbar-hide"
              >
                <HistoryView machineries={machineries} userId={user?.id} />
              </motion.div>
            ) : (
              <motion.div 
                key="support"
                initial={{ opacity: 0, filter: "blur(10px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(10px)" }}
                className="flex-1 overflow-y-auto p-12 scrollbar-hide"
              >
                <SupportView />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {selectedMachine && (
              <MachineryDetail 
                machinery={selectedMachine} 
                onClose={() => setSelectedMachine(null)}
                onBid={handleBid}
              />
            )}
          </AnimatePresence>
        </main>

        {/* Sidebar Activity - Fixed Right */}
        <aside className="w-72 bg-stone-925 border-l border-stone-800 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-stone-800 bg-stone-900/50">
            <h2 className="text-sm font-serif italic text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]"></span>
              Actividad en Vivo
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
            {notifications.length === 0 ? (
              <div className="py-20 text-center opacity-40">
                <p className="text-[10px] uppercase font-bold tracking-widest text-stone-600">Sin actividad reciente</p>
              </div>
            ) : (
              notifications.map((n) => (
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  key={n.id}
                  className={`bg-stone-900/50 p-4 rounded-lg border border-stone-800 transition-all ${!n.read ? 'border-amber-500/20 bg-amber-500/[0.02]' : 'opacity-60'}`}
                  onClick={() => markNotificationAsRead(n.id)}
                >
                  <div className="flex justify-between mb-2">
                    <span className={`text-[9px] font-black uppercase tracking-widest ${n.type === 'bid' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {n.type === 'bid' ? 'PUJA REALIZADA' : n.type === 'outbid' ? 'NUEVA PUJA' : 'EVENTO'}
                    </span>
                    <span className="text-[9px] text-stone-600 font-bold uppercase tracking-tighter">Ahora</span>
                  </div>
                  <p className="text-xs text-stone-300 leading-snug">{n.message}</p>
                </motion.div>
              ))
            )}
          </div>
          <div className="p-6 text-center border-t border-stone-800 bg-stone-900/20 backdrop-blur">
            <button className="text-[10px] uppercase tracking-widest font-black text-stone-600 hover:text-white transition-colors underline underline-offset-4 active:scale-95">Despejar historial</button>
          </div>
        </aside>
      </div>

      {/* Footer Info Bar */}
      <footer className="h-10 bg-stone-950 border-t border-stone-800 flex items-center justify-between px-8 text-[11px] text-stone-600 font-bold uppercase tracking-[0.15em] relative z-20">
        <div className="flex gap-8">
          <span className="flex items-center gap-2">Mercado: <span className="text-emerald-500">+12.4%</span></span>
          <span className="flex items-center gap-2">Postores: <span className="text-white">1,244</span></span>
        </div>
        <span className="font-sans lowercase font-normal italic opacity-60">© 2024 IronXchange. Expertos en subasta industrial.</span>
      </footer>
      <ChatAssistant machineryList={machineries} />
    </div>
  );
}
