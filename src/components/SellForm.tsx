import React, { useState, useRef } from 'react';
import { Category, Machinery } from '../types';
import { addDays } from 'date-fns';
import { Upload, X, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface SellFormProps {
  onSubmit: (machine: Omit<Machinery, 'id' | 'bids' | 'currentBid'>) => void;
  onCancel: () => void;
}

const CATEGORIES: Category[] = ['Excavadora', 'Bulldozer', 'Grúa', 'Cargador', 'Volquete', 'Compactador', 'Otras'];

export default function SellForm({ onSubmit, onCancel }: SellFormProps) {
  const [formData, setFormData] = useState({
    type: 'Excavadora' as Category,
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    hours: 0,
    location: '',
    condition: 'Excelente' as Machinery['condition'],
    basePrice: 0,
    duration: 3,
    description: '',
    images: [] as string[]
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateAI = async () => {
    if (!formData.brand || !formData.model) {
      alert('Por favor, ingresa marca y modelo para generar una descripción.');
      return;
    }
    
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Actúa como un experto vendedor de maquinaria pesada. Escribe una descripción técnica y comercial atractiva (en español) para una ${formData.type} marca ${formData.brand}, modelo ${formData.model}, año ${formData.year}, con ${formData.hours} horas de uso. Menciona su excelente estado técnico y por qué es una gran oportunidad de inversión. Mantén el tono profesional pero persuasivo. Máximo 150 palabras. No incluyas saludos ni despedidas, ve directo a la descripción.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      
      const text = response.text;
      
      if (text) {
        setFormData(prev => ({ ...prev, description: text.trim() }));
      }
    } catch (error) {
      console.error("AI Generation Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      if (formData.images.length < 6) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 600;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, dataUrl].slice(0, 6)
            }));
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      endsAt: addDays(new Date(), formData.duration),
      sellerId: 'currentUser',
      sellerName: 'Luis Meza',
      images: formData.images.length > 0 ? formData.images : ['https://images.unsplash.com/photo-1581094288338-2314dddb7ec4?auto=format&fit=crop&q=80&w=800'],
    });
  };

  const handleNumberChange = (field: string, value: string) => {
    const num = parseInt(value);
    setFormData({ ...formData, [field]: isNaN(num) ? 0 : num });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Tipo de Maquinaria</label>
          <select
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors appearance-none"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as Category })}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Marca</label>
          <input
            required
            type="text"
            placeholder="ej: Caterpillar"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Modelo</label>
          <input
            required
            type="text"
            placeholder="ej: 320D GC"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Año</label>
          <input
            required
            type="number"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.year || ''}
            onChange={(e) => handleNumberChange('year', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Horas de uso</label>
          <input
            required
            type="number"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.hours || ''}
            onChange={(e) => handleNumberChange('hours', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Ubicación</label>
          <input
            required
            type="text"
            placeholder="Ciudad, País"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Precio Base (USD)</label>
          <input
            required
            type="number"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors font-mono"
            value={formData.basePrice || ''}
            onChange={(e) => handleNumberChange('basePrice', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Duración Subasta (Días)</label>
          <input
            required
            type="number"
            min="1"
            max="30"
            className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors"
            value={formData.duration || ''}
            onChange={(e) => handleNumberChange('duration', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Imágenes de la Maquinaria</label>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Upload Button */}
          {formData.images.length < 6 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-stone-800 bg-stone-900/50 flex flex-col items-center justify-center gap-2 hover:border-amber-500/50 hover:bg-stone-800 transition-all group"
            >
              <Upload size={24} className="text-stone-600 group-hover:text-amber-500 transition-colors" />
              <span className="text-[8px] font-black uppercase tracking-widest text-stone-600 group-hover:text-amber-500">Subir Foto</span>
              <input 
                ref={fileInputRef}
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange}
              />
            </button>
          )}

          {/* Previews */}
          {formData.images.map((url, i) => (
            <div key={i} className="aspect-square rounded-xl border border-stone-800 bg-stone-900 overflow-hidden relative group">
              <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 p-1 bg-black/60 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <X size={12} />
              </button>
              {i === 0 && (
                <div className="absolute bottom-0 left-0 right-0 bg-amber-500 py-1 text-[8px] font-black uppercase tracking-widest text-black text-center">
                  Principal
                </div>
              )}
            </div>
          ))}

          {/* Empty Slots */}
          {formData.images.length === 0 && (
            <div className="md:col-span-3 lg:col-span-5 flex items-center justify-center border border-stone-800 rounded-xl bg-stone-925/30 border-dashed">
              <div className="text-center py-8">
                <ImageIcon size={32} className="text-stone-800 mx-auto mb-2" />
                <p className="text-[10px] text-stone-600 uppercase font-bold tracking-widest">Selecciona hasta 6 fotos nítidas</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Descripción detallada</label>
          <button
            type="button"
            onClick={handleGenerateAI}
            disabled={isGenerating || !formData.brand || !formData.model}
            className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isGenerating ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Sparkles size={12} className="group-hover:scale-110 transition-transform" />
            )}
            <span className="text-[10px] font-black uppercase tracking-widest">Generar con IA</span>
          </button>
        </div>
        <textarea
          required
          rows={6}
          placeholder="Describe las especificaciones técnicas, estado actual y extras incluidos..."
          className="w-full bg-stone-900 border border-stone-800 rounded-lg py-3 px-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-colors resize-none"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-8 py-3 bg-stone-800 hover:bg-stone-700 text-white text-xs font-black uppercase tracking-widest rounded-lg transition-all"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-8 py-3 bg-white hover:bg-amber-500 text-black text-xs font-black uppercase tracking-widest rounded-lg transition-all shadow-xl shadow-black/40"
        >
          Publicar Ahora
        </button>
      </div>
    </form>
  );
}
