import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, MapPin, TrendingUp, Hammer } from 'lucide-react';
import { Machinery } from '../types';
import { formatDistanceToNow, isPast } from 'date-fns';
import { es } from 'date-fns/locale';

interface AuctionCardProps {
  machinery: Machinery;
  onBid: (id: string, amount: number) => void;
  onClick: (machinery: Machinery) => void;
}

const AuctionCard: React.FC<AuctionCardProps> = ({ machinery, onBid, onClick }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      if (isPast(machinery.endsAt)) {
        setTimeLeft('Finalizada');
        setIsFinished(true);
      } else {
        setTimeLeft(formatDistanceToNow(machinery.endsAt, { locale: es }));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000 * 60);
    return () => clearInterval(interval);
  }, [machinery.endsAt]);

  const minNextBid = machinery.currentBid + 1000;
  const isEndingSoon = !isFinished && (machinery.endsAt.getTime() - new Date().getTime()) < 24 * 60 * 60 * 1000;

  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (machinery.bids.length > 0) {
      setIsHighlighted(true);
      const timer = setTimeout(() => setIsHighlighted(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [machinery.currentBid]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        borderColor: isHighlighted ? 'rgba(245, 158, 11, 0.5)' : 'rgba(41, 37, 36, 1)',
        backgroundColor: isHighlighted ? 'rgba(120, 113, 108, 0.05)' : 'rgba(28, 25, 23, 1)'
      }}
      whileHover={{ 
        y: -10,
        transition: { duration: 0.2 }
      }}
      onClick={() => onClick(machinery)}
      className="border rounded-xl overflow-hidden flex flex-col group hover:border-amber-500/50 transition-all shadow-xl hover:shadow-[0_20px_50px_-20px_rgba(245,158,11,0.2)] cursor-pointer"
    >
      <div className="h-44 bg-stone-900 relative flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-stone-925 to-transparent opacity-60 z-10"></div>
        <motion.img
          src={machinery.images[0]}
          alt={machinery.model}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.15 }}
          transition={{ duration: 0.8 }}
        />
        
        <div className="absolute top-3 left-3 z-20 bg-amber-500 text-black text-[9px] font-black px-2 py-0.5 rounded tracking-widest uppercase shadow-lg">
          {isFinished ? 'FINALIZADA' : 'ACTIVA'}
        </div>
        
        {!isFinished && (
          <div className={`absolute top-3 right-3 z-20 backdrop-blur text-[9px] px-2 py-0.5 rounded border flex items-center gap-1.5 font-black uppercase tracking-widest transition-colors ${
            isEndingSoon 
              ? 'bg-red-500/20 text-red-500 border-red-500/30' 
              : 'bg-black/50 text-white border-white/10'
          }`}>
            <Clock size={10} className={isEndingSoon ? 'animate-pulse' : ''} />
            {timeLeft}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-serif text-white tracking-tight leading-tight group-hover:text-amber-500 transition-colors">
            {machinery.brand} {machinery.model}
          </h3>
          <span className="text-stone-600 text-[10px] font-bold uppercase tracking-widest mt-1">
            {machinery.year} • {machinery.location.split(',')[1]?.trim() || 'PE'}
          </span>
        </div>
        
        <p className="text-xs text-stone-500 mb-6 line-clamp-1">
          {machinery.type}, {machinery.hours.toLocaleString()} horas de uso.
        </p>

        <div className="mt-auto pt-4 border-t border-stone-800/50 flex items-end justify-between">
          <div className="space-y-0.5">
            <span className="block text-[9px] text-stone-600 uppercase tracking-widest font-black">Puja Actual</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={machinery.currentBid}
                initial={{ y: 5, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: [0.9, 1.1, 1] }}
                exit={{ y: -5, opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="text-2xl font-mono text-amber-500 font-bold block leading-none tracking-tighter"
              >
                ${machinery.currentBid.toLocaleString()}
              </motion.span>
            </AnimatePresence>
          </div>
          
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              !isFinished && onBid(machinery.id, minNextBid);
            }}
            disabled={isFinished}
            whileHover={!isFinished ? { scale: 1.05 } : {}}
            whileTap={!isFinished ? { scale: 0.95 } : {}}
            className={`px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded transition-all shadow-lg ${
              isFinished 
                ? 'bg-stone-800 text-stone-600 cursor-not-allowed'
                : `bg-white text-black hover:bg-amber-500 hover:text-black cursor-pointer ${isEndingSoon ? 'animate-bounce shadow-amber-500/20' : ''}`
            }`}
          >
            {isFinished ? 'Cerrada' : 'Pujar'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default AuctionCard;
