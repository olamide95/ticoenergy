export type Category =
  | 'inverters'
  | 'batteries'
  | 'storage'
  | 'panels'
  | 'streetlights'
  | 'accessories';

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  { id: 'inverters', label: 'Inverters', blurb: 'Off-grid and hybrid inverters that run the whole house.' },
  { id: 'batteries', label: 'Lithium batteries', blurb: 'LiFePO4 packs that ride through the night.' },
  { id: 'storage', label: 'Commercial storage', blurb: 'Cabinet-scale BESS for estates, factories and campuses.' },
  { id: 'panels', label: 'Solar panels', blurb: 'High-yield mono modules sized for Nigerian rooftops.' },
  { id: 'streetlights', label: 'Solar street lights', blurb: 'All-in-one lights for estates, roads and compounds.' },
  { id: 'accessories', label: 'Accessories', blurb: 'Cables, breakers, mounts and protection.' },
];

export interface Spec { label: string; value: string }

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;          // naira; 0 with priceOnRequest = quote
  compareAt?: number;     // old price for strike-through
  cost?: number;          // owner-only, for gross profit
  priceOnRequest?: boolean;
  stock: number;
  images: string[];
  summary: string;
  description: string;
  specs: Spec[];
  featured?: boolean;
  published: boolean;
  createdAt: number;
}

export interface Project {
  id: string;
  title: string;
  location: string;
  segment: 'Government' | 'Institutional' | 'Industrial' | 'Commercial' | 'Residential';
  capacity: string;       // e.g. "10 kVA · 15 kWh"
  summary: string;
  images: string[];
  completedOn: string;    // yyyy-mm-dd
  published: boolean;
  createdAt: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'installed' | 'cancelled';
export type Channel = 'online' | 'walk-in' | 'whatsapp' | 'phone';

export interface OrderItem { productId: string; name: string; price: number; cost?: number; qty: number; category?: Category }

export interface Order {
  id: string;
  ref: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  paid: boolean;
  amountPaid: number;
  status: OrderStatus;
  channel: Channel;
  payment: 'transfer' | 'on-delivery' | 'cash' | 'pos';
  customer: { name: string; phone: string; email?: string; address?: string; city?: string };
  note?: string;
  stockApplied?: boolean;
  createdAt: number;
}

export interface Quote {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  segment?: string;
  organisation?: string;
  role?: string;
  reference?: string;   // tender / RFQ reference
  locations?: string;
  scope?: string;
  timeline?: string;
  budget?: string;
  message: string;
  sizing?: { dailyKwh: number; peakKw: number; inverterKva: number; batteryKwh: number; panels: number } | null;
  status: 'new' | 'contacted' | 'won' | 'lost';
  createdAt: number;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  quote: string;
  published: boolean;
  createdAt: number;
}

export interface Settings {
  phone: string;
  whatsapp: string;       // international, digits only
  email: string;
  address: string;
  promo: { active: boolean; text: string; endsAt?: string };
  bank: { name: string; accountName: string; accountNumber: string };
  deliveryFee: number;
}
