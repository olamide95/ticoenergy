import type { Order, Product, Project, Settings, OrderItem, Channel, OrderStatus } from './types';

const t = (d: string) => new Date(d).getTime();

export const SEED_SETTINGS: Settings = {
  phone: '0706 827 1603',
  whatsapp: '2347068271603',
  email: 'info@ticoenergy.ng',
  address: 'Nigeria Reinsurance Building, Plot 784A Herbert Macaulay Street, Central Business District, Abuja',
  promo: { active: true, text: 'Now accepting RFQs and tender enquiries for 2027 public lighting and storage projects', endsAt: '' },
  bank: { name: 'Your bank', accountName: 'Tico Energy Limited', accountNumber: '0000000000' },
  deliveryFee: 15000,
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'p1', slug: 'solarpro-15kwh-lithium-battery', name: 'SolarPro 15 kWh LiFePO4 Battery', brand: 'SolarPro',
    category: 'batteries', price: 4350000, compareAt: 4600000, cost: 3700000, stock: 24, featured: true, published: true,
    images: ['/img/warehouse-floor.jpg'],
    summary: 'Floor-standing lithium iron phosphate storage for whole-home backup.',
    description: 'A 15 kWh LiFePO4 bank on castors, built for daily deep cycling in Nigerian heat. Pairs with SolarPro and Solis inverters and carries the house through a full night of outages.',
    specs: [
      { label: 'Capacity', value: '15 kWh' }, { label: 'Chemistry', value: 'LiFePO4' },
      { label: 'Nominal voltage', value: '51.2 V' }, { label: 'Cycle life', value: '6,000+ at 80% DoD' },
      { label: 'Warranty', value: 'Manufacturer warranty' },
    ],
    createdAt: t('2026-09-02'),
  },
  {
    id: 'p2', slug: 'hailei-solarpro-125kwh-bess', name: 'SolarPro 125 kWh All-in-One BESS', brand: 'Hailei · SolarPro',
    category: 'storage', price: 0, priceOnRequest: true, stock: 3, featured: true, published: true,
    images: ['/img/bess-125kwh.jpg'],
    summary: 'High-voltage cabinet storage with built-in fire protection.',
    description: 'The ES-P125 is a complete energy storage system in one cabinet: modular battery, management and protection, rated C4 for corrosion. Built for estates, factories, hospitals and schools that cannot afford downtime.',
    specs: [
      { label: 'Energy', value: '125 kWh' }, { label: 'Nominal voltage', value: '409.6 V' },
      { label: 'Operating range', value: '371.2 – 460.8 V' }, { label: 'Max charge voltage', value: '460.8 V' },
      { label: 'Charge rate', value: '0.5C standard' }, { label: 'Cycle life', value: '8,000 at 0.5C, 90% DoD, 70% EOL' },
      { label: 'Cabinet', value: '1050 × 1050 × 2100 mm' }, { label: 'Protection', value: 'Fire suppression · C4 anti-corrosion' },
    ],
    createdAt: t('2026-09-10'),
  },
  {
    id: 'p3', slug: 'solis-off-grid-inverter-6kw', name: 'Solis Off-Grid Inverter 6 kW', brand: 'Solis',
    category: 'inverters', price: 1150000, compareAt: 1250000, cost: 960000, stock: 40, featured: true, published: true,
    images: ['/img/solis-inverter-stock.jpg'],
    summary: 'Pure sine wave off-grid inverter with built-in MPPT.',
    description: 'Solis off-grid inverters run homes and small offices independent of the grid, charging batteries from solar first and the grid or generator only when needed.',
    specs: [
      { label: 'Rated power', value: '6 kW' }, { label: 'Battery', value: '48 V' },
      { label: 'Solar input', value: 'Built-in MPPT' }, { label: 'Output', value: 'Pure sine wave, 230 V' },
    ],
    createdAt: t('2026-08-20'),
  },
  {
    id: 'p4', slug: 'solis-commercial-storage-system', name: 'Solis Commercial Hybrid + Storage', brand: 'Solis',
    category: 'storage', price: 0, priceOnRequest: true, stock: 2, published: true,
    images: ['/img/solis-storage-install.jpg'],
    summary: 'Three-phase hybrid inverter paired with a Solis storage cabinet.',
    description: 'A plant-room system for commercial buildings: three-phase hybrid inverter, cabinet storage and monitoring, installed and commissioned by our engineers.',
    specs: [
      { label: 'Configuration', value: 'Hybrid inverter + storage cabinet' }, { label: 'Phase', value: 'Three-phase' },
      { label: 'Monitoring', value: 'On-screen + remote' },
    ],
    createdAt: t('2026-07-12'),
  },
  {
    id: 'p5', slug: 'all-in-one-solar-street-light-200w', name: 'All-in-One Solar Street Light 200 W', brand: 'SolarPro',
    category: 'streetlights', price: 285000, compareAt: 310000, cost: 210000, stock: 120, featured: true, published: true,
    images: ['/img/streetlight-allinone.jpg', '/img/streetlights-warehouse.jpg'],
    summary: 'Panel, battery and LED in one housing, with pole bracket.',
    description: 'Dusk-to-dawn lighting with no trenching or wiring. Ships with mounting bracket and fixings; ideal for estates, access roads, car parks and school compounds.',
    specs: [
      { label: 'LED power', value: '200 W' }, { label: 'Panel', value: 'Integrated mono' },
      { label: 'Battery', value: 'Integrated lithium' }, { label: 'Control', value: 'Light sensor, dusk to dawn' },
      { label: 'Includes', value: 'Bracket and fixings' },
    ],
    createdAt: t('2026-08-01'),
  },
  {
    id: 'p6', slug: 'solar-street-light-150w', name: 'Solar Street Light 150 W', brand: 'SolarPro',
    category: 'streetlights', price: 225000, cost: 165000, stock: 80, published: true,
    images: ['/img/streetlights-warehouse.jpg'],
    summary: 'Four-module LED head for estates and compounds.',
    description: 'A lighter all-in-one light for inner roads and perimeters, with the same no-wiring install.',
    specs: [{ label: 'LED power', value: '150 W' }, { label: 'Control', value: 'Light sensor' }],
    createdAt: t('2026-08-01'),
  },
  {
    id: 'p7', slug: 'mono-solar-panel-550w', name: 'Mono PERC Solar Panel 550 W', brand: 'SolarPro',
    category: 'panels', price: 165000, cost: 132000, stock: 300, featured: true, published: true,
    images: [],
    summary: 'Half-cut mono module for rooftops and ground mounts.',
    description: 'High-efficiency 550 W module. Sold singly or as part of a sized system with mounting rails.',
    specs: [{ label: 'Power', value: '550 W' }, { label: 'Cell', value: 'Mono PERC, half-cut' }],
    createdAt: t('2026-06-15'),
  },
  {
    id: 'p8', slug: 'dc-protection-kit', name: 'DC Protection & Cabling Kit', brand: 'Tico',
    category: 'accessories', price: 95000, cost: 61000, stock: 60, published: true,
    images: [],
    summary: 'Breakers, surge protection, isolator and PV cable for one system.',
    description: 'Everything between panels and inverter that keeps a system safe: DC breaker, SPD, isolator and UV-rated PV cable.',
    specs: [{ label: 'Includes', value: 'DC breaker, SPD, isolator, 6 mm² PV cable' }],
    createdAt: t('2026-06-15'),
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'j1', title: 'Commercial hybrid storage plant room', location: 'Abuja', segment: 'Commercial',
    capacity: 'Three-phase hybrid · cabinet storage',
    summary: 'Solis hybrid inverter and storage cabinet installed and commissioned in a basement plant room.',
    images: ['/img/solis-storage-install.jpg'], completedOn: '2026-10-14', published: true, createdAt: t('2026-10-14'),
  },
  {
    id: 'j2', title: 'Road and estate street lighting supply', location: 'Abuja', segment: 'Government',
    capacity: '200 W and 150 W all-in-one lights',
    summary: 'All-in-one solar street lights staged at our warehouse for a public road and estate lighting rollout.',
    images: ['/img/streetlights-warehouse.jpg', '/img/streetlight-allinone.jpg'], completedOn: '2026-09-20', published: true, createdAt: t('2026-09-20'),
  },
  {
    id: 'j3', title: 'Off-grid inverter supply', location: 'Abuja', segment: 'Residential',
    capacity: 'Solis off-grid inverters',
    summary: 'Bulk Solis off-grid inverter delivery for residential installations.',
    images: ['/img/solis-inverter-stock.jpg'], completedOn: '2026-08-30', published: true, createdAt: t('2026-08-30'),
  },
];

/* ---------- Demo-only sales history (never written to Firebase) ---------- */
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

export function demoOrders(products: Product[]): Order[] {
  const r = rng(42);
  const sellable = products.filter(p => !p.priceOnRequest);
  const names = ['Aisha Bello', 'Chinedu Okafor', 'Fatima Yusuf', 'Emeka Nwosu', 'Grace Adeyemi', 'Ibrahim Musa', 'Kemi Alade', 'Tunde Bakare', 'Ngozi Eze', 'Musa Danjuma', 'Bola Ogun', 'Halima Sani'];
  const cities = ['Abuja', 'Abuja', 'Abuja', 'Lagos', 'Kaduna', 'Jos', 'Abuja'];
  const channels: Channel[] = ['online', 'online', 'walk-in', 'whatsapp', 'phone'];
  const out: Order[] = [];
  const now = Date.now();
  for (let i = 0; i < 140; i++) {
    const age = Math.floor(r() * 330);
    const created = now - age * 864e5 - Math.floor(r() * 864e5);
    const n = 1 + Math.floor(r() * 3);
    const items: OrderItem[] = [];
    for (let k = 0; k < n; k++) {
      const p = sellable[Math.floor(r() * sellable.length)];
      const qty = p.category === 'streetlights' ? 2 + Math.floor(r() * 10) : p.category === 'panels' ? 4 + Math.floor(r() * 8) : 1;
      if (!items.find(x => x.productId === p.id)) items.push({ productId: p.id, name: p.name, price: p.price, cost: p.cost, qty, category: p.category });
    }
    const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);
    const statusRoll = r();
    const status: OrderStatus = age < 6 && statusRoll < 0.5 ? 'pending' : statusRoll < 0.06 ? 'cancelled' : statusRoll < 0.5 ? 'installed' : statusRoll < 0.85 ? 'delivered' : 'confirmed';
    const paid = status === 'installed' || status === 'delivered' || (status === 'confirmed' && r() < 0.5);
    const total = subtotal + 15000;
    out.push({
      id: 'o' + i, ref: 'TCO-' + (10240 + i), items, subtotal, delivery: 15000, total,
      paid, amountPaid: paid ? total : status === 'confirmed' ? Math.round(total * 0.5) : 0,
      status, channel: channels[Math.floor(r() * channels.length)],
      payment: r() < 0.6 ? 'transfer' : 'on-delivery',
      customer: { name: names[Math.floor(r() * names.length)], phone: '080' + String(Math.floor(r() * 1e8)).padStart(8, '0'), city: cities[Math.floor(r() * cities.length)] },
      createdAt: created,
    });
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}
