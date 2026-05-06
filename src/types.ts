export type Category = 'Excavadora' | 'Bulldozer' | 'Grúa' | 'Cargador' | 'Volquete' | 'Compactador' | 'Otras';

export interface Bid {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  timestamp: Date;
}

export interface Machinery {
  id: string;
  type: Category;
  model: string;
  brand: string;
  year: number;
  hours: number;
  location: string;
  condition: 'Excelente' | 'Bueno' | 'Regular' | 'Para reparación';
  description: string;
  basePrice: number;
  currentBid: number;
  endsAt: Date;
  sellerId: string;
  sellerName: string;
  images: string[];
  bids: Bid[];
}

export interface Notification {
  id: string;
  type: 'bid' | 'auction_end' | 'outbid';
  message: string;
  machineryId: string;
  timestamp: Date;
  read: boolean;
}
