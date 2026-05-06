import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Clock, Hammer, CheckCircle2, TrendingUp, Calendar } from 'lucide-react';
import { Machinery } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface HistoryViewProps {
  machineries: Machinery[];
  userId?: string;
}

export default function HistoryView({ machineries, userId }: HistoryViewProps) {
  // Filter machinery where the user has placed at least one bid
  const userActivity = useMemo(() => {
    return machineries.filter(m => m.bids.some(b => b.userId === userId));
  }, [machineries, userId]);

  // Aggregate all bids across all active machineries and sort by amount (highest first)
  const topGlobalBids = useMemo(() => {
    const allBids = machineries.flatMap(m => 
      m.bids.map(b => ({
        ...b,
        machineName: `${m.brand} ${m.model}`,
        machineType: m.type
      }))
    );
    return allBids.sort((a, b) => b.amount - a.amount).slice(0, 10);
  }, [machineries]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-16 pb-20"
    >
      {/* Title Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-serif italic text-white mb-2">Panel de Control</h2>
          <p className="text-stone-500 font-medium">Gestiona tus participaciones y observa el mercado en tiempo real.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-stone-900 border border-stone-800 rounded-lg">
            <span className="block text-[8px] uppercase tracking-widest text-stone-600 font-black">Subastas Activas</span>
            <span className="text-xl font-mono font-bold text-amber-500">{userActivity.length}</span>
          </div>
        </div>
      </div>

      {/* User Activity Table */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
            <Clock size={20} />
          </div>
          <h3 className="text-xl font-bold text-white uppercase tracking-tight">Tu Actividad Reciente</h3>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-2xl border-b-4 border-b-stone-800">
          {userActivity.length === 0 ? (
            <div className="p-12 text-center">
              <Hammer size={48} className="text-stone-800 mx-auto mb-4" />
              <p className="text-stone-500 font-medium">Aún no has participado en ninguna subasta.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-800 bg-stone-925/50">
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Maquinaria</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Tu Última Puja</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Puja Actual</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Estado</th>
                </tr>
              </thead>
              <tbody>
                {userActivity.map((m) => {
                  const userLastBid = m.bids.find(b => b.userId === userId);
                  const isWinning = m.bids[0]?.userId === userId;

                  return (
                    <tr key={m.id} className="border-b border-stone-800 hover:bg-stone-850/30 transition-colors group">
                      <td className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-stone-800 overflow-hidden border border-stone-700 p-1">
                            <img src={m.images[0]} alt={m.model} className="w-full h-full object-cover rounded shadow-inner opacity-80 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div>
                            <span className="block text-sm font-bold text-stone-200">{m.brand} {m.model}</span>
                            <span className="text-[10px] text-stone-500 font-medium uppercase tracking-tighter">{m.location}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-5 text-sm font-mono text-stone-400 font-bold">
                        ${userLastBid?.amount.toLocaleString()}
                      </td>
                      <td className="p-5">
                        <span className="text-base font-mono text-amber-500 font-black">
                          ${m.currentBid.toLocaleString()}
                        </span>
                      </td>
                      <td className="p-5">
                        <span className={`px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${
                          isWinning ? 'text-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/20' :
                          'text-amber-500 bg-amber-500/10 ring-1 ring-amber-500/20'
                        }`}>
                          {isWinning ? <CheckCircle2 size={12} /> : <TrendingUp size={12} />}
                          {isWinning ? 'Ganando' : 'Superado'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Global Top Bids Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500 rounded-lg text-black">
            <TrendingUp size={20} />
          </div>
          <h3 className="text-xl font-bold text-white uppercase tracking-tight">Top Pujas del Mercado</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-800 bg-stone-925/50">
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Postor</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Cantidad</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Maquinaria</th>
                  <th className="p-5 text-[10px] uppercase font-black tracking-widest text-stone-500">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {topGlobalBids.map((bid, index) => (
                  <tr key={bid.id} className="border-b border-stone-800 hover:bg-stone-850/30 transition-colors">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black ${
                          index === 0 ? 'bg-amber-500 text-black' : 
                          index === 1 ? 'bg-stone-200 text-black' :
                          index === 2 ? 'bg-amber-800 text-white' :
                          'bg-stone-800 text-stone-500'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="text-sm font-bold text-stone-200">{bid.userName}</span>
                      </div>
                    </td>
                    <td className="p-5 font-mono text-amber-500 font-black text-sm">
                      ${bid.amount.toLocaleString()}
                    </td>
                    <td className="p-5">
                      <span className="text-xs text-stone-400 font-medium">{bid.machineName}</span>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-1.5 text-stone-500">
                        <Calendar size={12} />
                        <span className="text-[10px] font-bold uppercase">
                          {format(bid.timestamp, 'dd MMM', { locale: es })}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            <div className="p-8 bg-amber-500 rounded-2xl shadow-xl shadow-amber-500/10 relative overflow-hidden group">
              <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-black/10 -rotate-12 group-hover:rotate-0 transition-transform duration-700" />
              <div className="relative z-10">
                <span className="text-[10px] font-black uppercase tracking-widest text-black/60">Puja Récord</span>
                <h4 className="text-4xl font-serif italic text-black my-2">
                  ${topGlobalBids[0]?.amount.toLocaleString() || '0'}
                </h4>
                <p className="text-xs font-bold text-black/80">{topGlobalBids[0]?.machineName || '-'}</p>
              </div>
            </div>
            
            <div className="p-6 bg-stone-900 border border-stone-800 rounded-2xl space-y-4">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-stone-500">Actividad Global</h5>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-stone-400 font-medium">Volumen Total</span>
                  <span className="text-sm font-mono text-white font-bold">
                    ${machineries.reduce((acc, m) => acc + m.currentBid, 0).toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-1 bg-stone-800 rounded-full overflow-hidden">
                  <div className="w-2/3 h-full bg-amber-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
