import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Clock, Hammer, ShieldCheck, Info, ChevronLeft, ChevronRight, User, TrendingUp, History } from 'lucide-react';
import { Machinery } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface MachineryDetailProps {
  machinery: Machinery;
  onClose: () => void;
  onBid: (id: string, amount: number) => void;
}

export default function MachineryDetail({ machinery, onClose, onBid }: MachineryDetailProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [bidAmount, setBidAmount] = useState(machinery.currentBid + 1000);

  const minNextBid = machinery.currentBid + 500;
  const isFinished = new Date() > machinery.endsAt;

  const handleQuickBid = (amount: number) => {
    onBid(machinery.id, amount);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % machinery.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + machinery.images.length) % machinery.images.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-stone-925 w-full max-w-6xl h-full max-h-[90vh] rounded-3xl overflow-hidden border border-stone-800 shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col md:flex-row relative"
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-[110] p-2 bg-stone-900/50 hover:bg-stone-800 text-white rounded-full border border-white/10 transition-all active:scale-95"
        >
          <X size={24} />
        </button>

        {/* Left Side: Visuals */}
        <div className="w-full md:w-3/5 h-1/2 md:h-full bg-stone-950 relative group">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageIndex}
              src={machinery.images[currentImageIndex]}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Image Navigation */}
          {machinery.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 hover:bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all border border-white/5"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 hover:bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all border border-white/5"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {machinery.images.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all ${
                  i === currentImageIndex ? 'w-8 bg-amber-500' : 'w-2 bg-white/20'
                }`}
              />
            ))}
          </div>

          <div className="absolute top-6 left-6 flex gap-3">
             <div className="bg-amber-500 text-black px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl">
               {machinery.condition}
             </div>
             <div className="bg-stone-900/80 backdrop-blur text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/10">
               {machinery.year}
             </div>
          </div>
        </div>

        {/* Right Side: Info & Actions */}
        <div className="w-full md:w-2/5 h-1/2 md:h-full flex flex-col bg-stone-900/50 border-l border-stone-800">
          <div className="p-8 flex-1 overflow-y-auto scrollbar-hide space-y-8">
            {/* Header */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-stone-500">
                <span className="text-[10px] font-black uppercase tracking-widest">{machinery.type}</span>
                <span className="w-1 h-1 bg-stone-700 rounded-full" />
                <div className="flex items-center gap-1">
                  <MapPin size={12} />
                  <span className="text-[10px] font-black uppercase tracking-widest">{machinery.location}</span>
                </div>
              </div>
              <h2 className="text-4xl font-serif italic text-white leading-tight">
                {machinery.brand} <span className="text-amber-500">{machinery.model}</span>
              </h2>
            </div>

            {/* Countdown Block */}
            {!isFinished && (
               <div className="bg-stone-900 border border-stone-800 p-6 rounded-2xl flex items-center justify-between">
                 <div>
                   <span className="block text-[8px] uppercase tracking-[0.2em] text-stone-500 font-black mb-1">Tiempo Restante</span>
                   <div className="flex items-center gap-3 text-white">
                      <Clock className="text-amber-500 animate-pulse" size={24} />
                      <span className="text-xl font-mono font-bold">
                        {formatDistanceToNow(machinery.endsAt, { locale: es })}
                      </span>
                   </div>
                 </div>
                 <div className="h-10 w-px bg-stone-800" />
                 <div className="text-right">
                    <span className="block text-[8px] uppercase tracking-[0.2em] text-stone-500 font-black mb-1">Pujas Realizadas</span>
                    <span className="text-xl font-mono font-bold text-stone-300">{machinery.bids.length}</span>
                 </div>
               </div>
            )}

            {/* Price Block */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <span className="block text-[10px] uppercase font-black text-stone-500 tracking-widest mb-1">Puja Actual</span>
                  <span className="text-5xl font-mono text-amber-500 font-black tracking-tighter">
                    ${machinery.currentBid.toLocaleString()}
                  </span>
                </div>
                <div className="text-right">
                   <span className="block text-[10px] uppercase font-black text-stone-500 tracking-widest mb-1">Precio Base</span>
                   <span className="text-lg font-mono text-stone-400 font-bold line-through opacity-50">
                     ${machinery.basePrice.toLocaleString()}
                   </span>
                </div>
              </div>

              {/* Quick Bids */}
              {!isFinished && (
                <div className="flex gap-2">
                  {[1000, 5000, 10000].map((add) => (
                    <button
                      key={add}
                      onClick={() => onBid(machinery.id, machinery.currentBid + add)}
                      className="flex-1 bg-stone-800 hover:bg-amber-500 hover:text-black border border-stone-700 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all active:scale-95"
                    >
                      +${(add/1000)}k
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-stone-400">
                  <Info size={16} className="text-amber-500" />
                  <h3 className="text-xs font-black uppercase tracking-widest">Descripción del Vendedor</h3>
               </div>
               <p className="text-sm text-stone-400 leading-relaxed font-medium bg-stone-800/20 p-4 rounded-xl border border-stone-800/50">
                 {machinery.description}
               </p>
            </div>

             {/* Specs */}
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-stone-900 border border-stone-800 rounded-xl">
                  <span className="block text-[8px] uppercase tracking-widest text-stone-500 font-black mb-1">Horas de Uso</span>
                  <span className="text-lg font-mono font-bold text-white">{machinery.hours.toLocaleString()}</span>
                </div>
                <div className="p-4 bg-stone-900 border border-stone-800 rounded-xl">
                  <span className="block text-[8px] uppercase tracking-widest text-stone-500 font-black mb-1">Año</span>
                  <span className="text-lg font-mono font-bold text-white">{machinery.year}</span>
                </div>
             </div>

            {/* Bid History */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-stone-400">
                  <History size={16} className="text-amber-500" />
                  <h3 className="text-xs font-black uppercase tracking-widest">Historial de Pujas</h3>
               </div>
               <div className="space-y-2">
                 {machinery.bids.length === 0 ? (
                   <div className="text-center py-6 border border-dashed border-stone-800 rounded-xl">
                     <p className="text-[10px] text-stone-600 font-black uppercase tracking-widest">Sin ofertas todavía</p>
                   </div>
                 ) : (
                   machinery.bids.slice(0, 5).map((bid, i) => (
                     <div key={bid.id} className={`flex items-center justify-between p-3 rounded-lg border border-stone-800/50 ${i === 0 ? 'bg-amber-500/5 border-amber-500/20' : 'bg-stone-900/30'}`}>
                        <div className="flex items-center gap-3">
                           <div className={`w-6 h-6 rounded flex items-center justify-center ${i === 0 ? 'bg-amber-500 text-black' : 'bg-stone-800 text-stone-500'}`}>
                             <User size={12} />
                           </div>
                           <div>
                              <span className={`block text-xs font-bold ${i === 0 ? 'text-amber-500' : 'text-stone-300'}`}>{bid.userName}</span>
                              <span className="text-[8px] text-stone-600 uppercase font-bold">{formatDistanceToNow(bid.timestamp, { locale: es })} atrás</span>
                           </div>
                        </div>
                        <span className={`text-sm font-mono font-black ${i === 0 ? 'text-amber-500' : 'text-stone-400'}`}>${bid.amount.toLocaleString()}</span>
                     </div>
                   ))
                 )}
               </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="p-8 bg-stone-900 border-t border-stone-800 space-y-4">
             <div className="flex items-center gap-2 bg-stone-925 border border-stone-800 p-1 px-3 rounded-xl focus-within:border-amber-500 transition-colors">
               <span className="text-stone-500 font-mono font-bold">$</span>
               <input 
                 type="number"
                 min={minNextBid}
                 value={bidAmount}
                 onChange={(e) => setBidAmount(Number(e.target.value))}
                 className="flex-1 bg-transparent border-none outline-none py-3 font-mono text-xl text-white font-black"
               />
               <button 
                 onClick={() => setBidAmount(prev => prev + 1000)}
                 className="p-2 hover:bg-stone-800 rounded-lg text-stone-500 transition-all"
               >
                 +1k
               </button>
             </div>

             <button
               disabled={isFinished || bidAmount < minNextBid}
               onClick={() => onBid(machinery.id, bidAmount)}
               className={`w-full py-5 rounded-xl text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-2xl ${
                 isFinished
                   ? 'bg-stone-800 text-stone-600 pointer-events-none'
                   : 'bg-white text-black hover:bg-amber-500 hover:shadow-amber-500/20'
               }`}
             >
               <TrendingUp size={16} />
               {isFinished ? 'Puja Finalizada' : 'Confirmar Mi Oferta'}
             </button>

             <div className="flex items-center justify-center gap-2 text-stone-600">
               <ShieldCheck size={14} />
               <span className="text-[8px] font-black uppercase tracking-widest italic">IronXchange Secured Transaction</span>
             </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
