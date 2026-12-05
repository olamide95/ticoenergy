import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cart';

export const metadata: Metadata = {
  title: { default: 'Tico Energy Limited — Solar and storage for government and large-scale projects', template: '%s · Tico Energy' },
  description: 'Abuja-based solar contractor and SolarPro Partner Distributor. Street lighting, solar for health centres, schools and public buildings, industrial battery storage, bulk equipment supply, installation and maintenance across Nigeria.',
  keywords: ['solar contractor Nigeria', 'solar street light contract', 'government solar projects Nigeria', 'solar Abuja', 'inverter Abuja', 'lithium battery Nigeria', 'SolarPro Nigeria', 'solar street light Nigeria', 'BESS Nigeria', 'Tico Energy'],
  openGraph: { title: 'Tico Energy Limited', description: 'Your trusted energy partner — solar supply, installation and maintenance.', images: ['/img/warehouse-floor.jpg'], locale: 'en_NG', type: 'website' },
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = { themeColor: '#1537A6', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
