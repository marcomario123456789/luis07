import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Phone, Mail, HelpCircle, ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: "¿Cómo puedo participar en una subasta?",
    answer: "Para participar, primero debes registrarte en nuestra plataforma. Una vez iniciada la sesión, navega por el catálogo de subastas, selecciona la maquinaria de tu interés y realiza tu oferta. El sistema te notificará si alguien supera tu puja."
  },
  {
    question: "¿Qué sucede si gano una subasta?",
    answer: "¡Felicidades! Si resultas ganador, recibirás una notificación inmediata y un correo electrónico con los pasos a seguir. Nuestro equipo de logística se pondrá en contacto contigo dentro de las siguientes 24 horas para coordinar la facturación y el traslado."
  },
  {
    question: "¿Cómo se verifica el estado de la maquinaria?",
    answer: "Todos los vendedores en IronXchange son verificados. Las descripciones generadas con IA y las fichas técnicas proporcionan detalles precisos. Además, recomendamos revisar las fotos detalladas y, si es necesario, solicitar una inspección técnica presencial a través de nuestro soporte."
  },
  {
    question: "¿Cuáles son los métodos de pago aceptados?",
    answer: "Aceptamos transferencias bancarias nacionales e internacionales, depósitos en garantía (escrow) y pagos mediante cartas de crédito para asegurar la transparencia y seguridad en transacciones de alto valor."
  },
  {
    question: "¿IronXchange gestiona el transporte?",
    answer: "Sí, contamos con una red de aliados logísticos especializados en carga pesada. Podemos gestionar el traslado desde el patio del vendedor directamente hasta tu ubicación de proyecto, incluyendo trámites aduaneros si es necesario."
  }
];

export default function SupportView() {
  const [showFaqs, setShowFaqs] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const supportChannels = [
    { icon: MessageSquare, title: 'Chat en Vivo', desc: 'Soporte inmediato por expertos.', color: 'text-emerald-500', href: '#' },
    { icon: Phone, title: 'WhatsApp Regional', desc: '+51 991 382 309', color: 'text-amber-500', href: 'https://wa.me/51991382309' },
    { icon: Mail, title: 'Correo Electrónico', desc: 'luis.meza.r@tecsup.edu.pe', color: 'text-blue-500', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=luis.meza.r@tecsup.edu.pe' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-12"
    >
      <div className="text-center">
        <h2 className="text-4xl font-serif italic text-white mb-3">Centro de Soporte</h2>
        <p className="text-stone-500 max-w-lg mx-auto">Estamos aquí para ayudarte con cualquier duda sobre tus subastas o el funcionamiento de la plataforma.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {supportChannels.map((channel, i) => (
          <motion.a 
            key={i} 
            href={channel.href}
            target={channel.href.startsWith('http') ? '_blank' : undefined}
            rel={channel.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            whileHover={{ y: -5 }}
            className="bg-stone-900 border border-stone-800 p-8 rounded-2xl text-center group hover:border-amber-500/30 transition-all shadow-xl block"
          >
            <div className={`w-14 h-14 rounded-2xl bg-stone-800 flex items-center justify-center mx-auto mb-6 ${channel.color}`}>
              <channel.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{channel.title}</h3>
            <p className="text-sm text-stone-500 group-hover:text-stone-300 transition-colors">{channel.desc}</p>
          </motion.a>
        ))}
      </div>

      <div className="space-y-6">
        <div className="bg-stone-925 border border-stone-800 rounded-3xl p-10 relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/5 rounded-full blur-[80px]" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="w-20 h-20 bg-stone-900 border border-stone-800 rounded-2xl flex items-center justify-center text-amber-500 shadow-2xl">
              <HelpCircle size={40} strokeWidth={1} />
            </div>
            <div className="flex-1 text-center md:text-left space-y-4">
              <h4 className="text-2xl font-serif italic text-white tracking-tight">Preguntas Frecuentes</h4>
              <p className="text-stone-500 leading-relaxed text-sm">Consulta nuestra base de conocimientos para encontrar respuestas rápidas sobre depósitos de garantía, logística de transporte y verificación de maquinaria.</p>
              <button 
                onClick={() => setShowFaqs(!showFaqs)}
                className="px-8 py-3 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-amber-500 transition-all active:scale-95"
              >
                {showFaqs ? 'Ocultar preguntas' : 'Ver base de datos'}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showFaqs && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 pt-6">
                {FAQS.map((faq, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-stone-900/50 border border-stone-800 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                      className="w-full p-5 flex items-center justify-between text-left group"
                    >
                      <span className="text-sm font-bold text-stone-200 group-hover:text-amber-500 transition-colors uppercase tracking-wide">{faq.question}</span>
                      <ChevronDown 
                        size={18} 
                        className={`text-stone-600 transition-transform duration-300 ${openFaqIndex === index ? 'rotate-180 text-amber-500' : ''}`} 
                      />
                    </button>
                    <AnimatePresence>
                      {openFaqIndex === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                        >
                          <div className="px-5 pb-5 pt-0">
                            <p className="text-sm text-stone-500 leading-relaxed border-t border-stone-800 pt-4">
                              {faq.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
