import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hammer, Lock, User, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Get users from localStorage
    const storedUsers = JSON.parse(localStorage.getItem('ironxchange_users') || '[]');

    setTimeout(() => {
      if (isRegistering) {
        // Registration Logic
        if (password !== confirmPassword) {
          setError('Las contraseñas no coinciden');
          setLoading(false);
          return;
        }

        const userExists = storedUsers.find((u: any) => u.username === username);
        if (userExists) {
          setError('El usuario ya existe');
          setLoading(false);
          return;
        }

        const newUser = { id: Math.random().toString(36).substr(2, 9), username, password };
        localStorage.setItem('ironxchange_users', JSON.stringify([...storedUsers, newUser]));
        
        // After registration, log them in
        onLogin(username);
        setLoading(false);
      } else {
        // Login Logic
        const user = storedUsers.find((u: any) => u.username === username && u.password === password);
        
        // Special case for a default admin or similar if needed, 
        // but the requirement says "must register first"
        
        if (user) {
          onLogin(username);
        } else {
          setError('Usuario o contraseña inválidos');
        }
        setLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-stone-900 border border-stone-800 shadow-2xl mb-6 group transition-all hover:border-amber-500/50">
            <Hammer size={32} className="text-amber-500 group-hover:rotate-12 transition-transform" />
          </div>
          <h1 className="text-4xl font-serif italic text-white tracking-tight mb-2">
            IRON<span className="text-amber-500 font-sans not-italic text-lg ml-1 uppercase tracking-[0.2em] font-black">Xchange</span>
          </h1>
          <p className="text-stone-500 text-sm uppercase tracking-widest font-bold">Portal de Subastas Industriales</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-stone-925 border border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-[10px] uppercase font-black tracking-widest text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-stone-600 block ml-1">Usuario</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-600 group-focus-within:text-amber-500 transition-colors" size={18} />
              <input
                required
                type="text"
                placeholder="Nombre de usuario"
                className="w-full bg-stone-950 border border-stone-800 rounded-xl py-3.5 pl-12 pr-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-all placeholder:text-stone-700 font-medium"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-stone-600 block ml-1">Contraseña</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-600 group-focus-within:text-amber-500 transition-colors" size={18} />
              <input
                required
                type="password"
                placeholder="••••••••"
                className="w-full bg-stone-950 border border-stone-800 rounded-xl py-3.5 pl-12 pr-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-all placeholder:text-stone-700 font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {isRegistering && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <label className="text-[10px] uppercase font-black tracking-widest text-stone-600 block ml-1">Confirmar Contraseña</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-600 group-focus-within:text-amber-500 transition-colors" size={18} />
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl py-3.5 pl-12 pr-4 text-sm text-stone-200 outline-none focus:border-amber-500/50 transition-all placeholder:text-stone-700 font-medium"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </motion.div>
          )}

          {!isRegistering && (
            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded border-stone-800 bg-stone-950 checked:bg-amber-500 transition-all" />
                <span className="text-xs text-stone-500 font-bold uppercase tracking-tighter group-hover:text-stone-300">Recordarme</span>
              </label>
              <button type="button" className="text-[10px] uppercase font-black text-amber-500/60 hover:text-amber-500 transition-colors tracking-widest">¿Olvidaste tu clave?</button>
            </div>
          )}

          <button
            disabled={loading}
            type="submit"
            className="w-full py-4 bg-white hover:bg-amber-500 text-black text-xs font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-black/40 flex items-center justify-center gap-2 group active:scale-[0.98]"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                {isRegistering ? 'Crear mi Cuenta' : 'Ingresar al Sistema'}
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-stone-600 text-xs font-bold uppercase tracking-widest">
            {isRegistering ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta?'} 
            <button 
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              className="text-amber-500 ml-2 underline underline-offset-4 decoration-stone-800 hover:decoration-amber-500 transition-all font-black"
            >
              {isRegistering ? 'Inicia Sesión' : 'Regístrate ahora'}
            </button>
          </p>
        </div>
      </motion.div>

      <footer className="absolute bottom-8 text-[10px] text-stone-700 font-bold uppercase tracking-[0.3em]">
        IronXchange System v2.4 • Seguridad Certificada
      </footer>
    </div>
  );
}
