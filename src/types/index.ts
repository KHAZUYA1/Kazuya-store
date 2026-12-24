export interface Product {
  id: string;
  name: string;
  price: number;
  fakePrice?: number;
  category: string;
  image: string;
  images?: string[];
  description?: string;
  videoUrl?: string;
  landingUrl?: string; // <--- Wajib ada agar tombol & input halaman produk tidak error
  paymentLink?: string;
  isVisible?: boolean;
  isBestSeller?: boolean;
  timestamp?: any;
}