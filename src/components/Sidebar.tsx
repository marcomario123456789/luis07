import React from 'react';
import { Search, HardHat, Truck, Tractor, Construction, Layers } from 'lucide-react';
import { Category } from '../types';
import { motion } from 'motion/react';

interface SidebarProps {
  search: string;
  setSearch: (s: string) => void;
  selectedCategory: Category | 'All';
  setCategory: (c: Category | 'All') => void;
  minPrice: string;
  setMinPrice: (p: string) => void;
  maxPrice: string;
  setMaxPrice: (p: string) => void;
}

const CATEGORIES: { label: string; value: Category | 'All'; icon: any }[] = [
  { label: 'Todos', value: 'All', icon: Layers },
  { label: 'Excavadoras', value: 'Excavadora', icon: Tractor },
  { label: 'Bulldozers', value: 'Bulldozer', icon: Construction },
  { label: 'Grúas', value: 'Grúa', icon: Construction },
  { label: 'Cargadores', value: 'Cargador', icon: Truck },
  { label: 'Volquetes', value: 'Volquete', icon: Truck },
  { label: 'Compactadores', value: 'Compactador', icon: HardHat },
];

export default function Sidebar({
  search,
  setSearch,
  selectedCategory,
  setCategory,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice
}: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 border-r border-stone-800 bg-stone-925 p-6 space-y-8 h-full">
      {/* Categories */}
      <div>
        <h2 className="text-[10px] uppercase tracking-[0.2em] text-stone-600 font-bold mb-4">Categorías</h2>
        <ul className="space-y-3">
          {CATEGORIES.map((cat) => (
            <motion.li
              key={cat.value}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCategory(cat.value)}
              className={`relative flex items-center justify-between text-sm cursor-pointer transition-all px-3 py-2 rounded-lg ${
                selectedCategory === cat.value
                  ? 'text-amber-500 bg-amber-500/10'
                  : 'text-stone-500 hover:text-white hover:bg-stone-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <cat.icon size={16} strokeWidth={selectedCategory === cat.value ? 2.5 : 1.5} />
                <span className={selectedCategory === cat.value ? 'font-bold' : ''}>{cat.label}</span>
              </div>
              {selectedCategory === cat.value && (
                <motion.div
                  layoutId="activeCategory"
                  className="absolute left-0 w-1 h-4 bg-amber-500 rounded-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Advanced Filters */}
      <div>
        <h2 className="text-[10px] uppercase tracking-[0.2em] text-stone-600 font-bold mb-4">Filtros Avanzados</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] text-stone-500 uppercase tracking-wider">Búsqueda</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" size={12} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Marca o modelo..."
                className="w-full bg-stone-950 border border-stone-800 rounded py-2 pl-9 pr-3 text-xs text-stone-300 focus:outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-stone-500 uppercase tracking-wider">Rango de Precio (USD)</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Mín"
                className="flex-1 h-8 bg-stone-950 border border-stone-800 rounded px-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500/50 transition-colors"
              />
              <span className="text-stone-700">—</span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Máx"
                className="flex-1 h-8 bg-stone-950 border border-stone-800 rounded px-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>
          </div>

          <button 
            onClick={() => {
              setSearch('');
              setCategory('All');
              setMinPrice('');
              setMaxPrice('');
            }}
            className="w-full py-2 bg-stone-800 hover:bg-stone-700 text-white text-[10px] uppercase tracking-widest font-bold rounded transition-all"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>
    </aside>
  );
}
