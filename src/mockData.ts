import { Machinery } from './types';
import { addDays, subHours } from 'date-fns';

export const MOCK_MACHINERY: Machinery[] = [
  {
    id: '1',
    type: 'Excavadora',
    model: '320D',
    brand: 'Caterpillar',
    year: 2019,
    hours: 4500,
    location: 'Lima, Perú',
    condition: 'Excelente',
    description: 'Excavadora CAT 320D en excelente estado. Mantenimiento preventivo al día, motor revisado 500 horas atrás. Incluye cucharón 0.9m³ y martillo hidráulico.',
    basePrice: 120000,
    currentBid: 145000,
    endsAt: addDays(new Date(), 2),
    sellerId: 's1',
    sellerName: 'Constructora Andes SAC',
    images: [
      'https://images.unsplash.com/photo-1579482811466-23136a5666ca?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1570535308696-22441c09831d?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1586864387917-af7097f72f2c?auto=format&fit=crop&q=80&w=800'
    ],
    bids: [
      { id: 'b1', userId: 'u1', userName: 'J. Ramírez', amount: 145000, timestamp: subHours(new Date(), 2) },
      { id: 'b2', userId: 'u2', userName: 'M. Torres', amount: 138000, timestamp: subHours(new Date(), 4) }
    ]
  },
  {
    id: '2',
    type: 'Grúa',
    model: '120 EC-H 8',
    brand: 'Liebherr',
    year: 2017,
    hours: 8200,
    location: 'Arequipa, Perú',
    condition: 'Bueno',
    description: 'Grúa torre Liebherr con capacidad máxima 8 toneladas. Radio de trabajo hasta 60m. Certificada para trabajo en zonas de alta sismicidad.',
    basePrice: 350000,
    currentBid: 485000,
    endsAt: addDays(new Date(), 1),
    sellerId: 's2',
    sellerName: 'Grúas del Sur EIRL',
    images: [
      'https://images.unsplash.com/photo-1541625602330-2277a1cd1f59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1534067783941-51c9c23eccfd?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1493397665643-c5afe5759fe4?auto=format&fit=crop&q=80&w=800'
    ],
    bids: [
      { id: 'b3', userId: 'u3', userName: 'Consorcio Lima', amount: 485000, timestamp: subHours(new Date(), 1) }
    ]
  },
  {
    id: '3',
    type: 'Bulldozer',
    model: 'D65EX-17',
    brand: 'Komatsu',
    year: 2020,
    hours: 2100,
    location: 'Cusco, Perú',
    condition: 'Excelente',
    description: 'Bulldozer Komatsu D65 con solo 2,100 horas. Hoja semiuniversal de 3.9m, ripper monoshank trasero.',
    basePrice: 180000,
    currentBid: 197500,
    endsAt: addDays(new Date(), 3),
    sellerId: 's3',
    sellerName: 'Minería Alta Andina SA',
    images: [
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1621533033504-2660a5e2f753?auto=format&fit=crop&q=80&w=800'
    ],
    bids: []
  },
  {
    id: '4',
    type: 'Volquete',
    model: 'Actros 4140K',
    brand: 'Mercedes',
    year: 2021,
    hours: 85000,
    location: 'Piura, Perú',
    condition: 'Excelente',
    description: 'Volquete Mercedes Actros 4140K 8x4. Capacidad de carga 20m³. Motor Euro V, caja automática.',
    basePrice: 75000,
    currentBid: 82000,
    endsAt: addDays(new Date(), 4),
    sellerId: 's4',
    sellerName: 'Trans Minero SAC',
    images: [
      'https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1596541223130-5d31a73fb6c6?auto=format&fit=crop&q=80&w=800'
    ],
    bids: []
  }
];
