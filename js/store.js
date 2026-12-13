const STORAGE_KEY = 's7_products_v1';

const DEFAULT_PRODUCTS = [
  {
    id: 's7-01',
    name: 'VOID OVERSIZED TEE V1',
    price: 68.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    description: 'Heavyweight 280GSM organic cotton. Boxy cut with dropped shoulders and raw hem detailing.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-02',
    name: 'ECLIPSE HEAVY HOODIE',
    price: 145.00,
    category: 'Hoodies',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1000&auto=format&fit=crop',
    description: 'Custom milled French terry. Double-layered oversized hood with minimal branded metal hardware.',
    sizes: ['M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-03',
    name: 'MONOLITH OVERSIZED SHIRT',
    price: 95.00,
    category: 'Shirts',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop',
    description: 'Structured Japanese twill oversized button-down with elongated back hem and clean placket.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  }
];

// Simple in-memory fallback for Node test runner if localStorage is absent
let memoryStore = {};

function getStorage() {
  if (typeof localStorage !== 'undefined') {
    return localStorage;
  }
  return {
    getItem: (key) => memoryStore[key] || null,
    setItem: (key, val) => { memoryStore[key] = val; },
    removeItem: (key) => { delete memoryStore[key]; }
  };
}

export function getProducts() {
  const store = getStorage();
  const data = store.getItem(STORAGE_KEY);
  if (!data) {
    store.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  return JSON.parse(data);
}

export function saveProduct(product) {
  const products = getProducts();
  products.unshift(product);
  const store = getStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

export function deleteProduct(id) {
  let products = getProducts();
  products = products.filter(p => p.id !== id);
  const store = getStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}
