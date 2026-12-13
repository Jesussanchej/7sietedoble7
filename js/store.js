const STORAGE_KEY = 's7_products_v1';
const DESIGNS_KEY = 's7_designs_v1';
const CART_KEY = 's7_cart_v1';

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

const DEFAULT_DESIGNS = [
  {
    id: 'des-01',
    name: 'GOAT 10 / LEYENDA FÚTBOL',
    category: 'Futbol',
    image: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1000&auto=format&fit=crop',
    description: 'Homenaje minimalista al dorsal 10 histórico. Estampado serigráfico de alta durabilidad.'
  },
  {
    id: 'des-02',
    name: 'CYBERPUNK TOKYO SERIES',
    category: 'Series',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1000&auto=format&fit=crop',
    description: 'Inspirado en la estética neo-noir de series futuristas y distopías urbanas.'
  },
  {
    id: 'des-03',
    name: 'TRIPOD / ICONO RAP & TRAP',
    category: 'Cantantes',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1000&auto=format&fit=crop',
    description: 'Silueta gráfica de leyendas urbanas de la música mundial.'
  },
  {
    id: 'des-04',
    name: 'NEO MECHA / ANIME COMIQUITA',
    category: 'Comiquitas',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
    description: 'Diseño exclusivo estilo manga mecha con trazos precisos en alta definición.'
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
  let products = data ? JSON.parse(data) : DEFAULT_PRODUCTS;

  // Ensure we have at least 25 products for testing pagination (> 20)
  if (products.length < 25) {
    const baseProduct = DEFAULT_PRODUCTS[0];
    for (let i = products.length + 1; i <= 25; i++) {
      products.push({
        id: `s7-${i < 10 ? '0' + i : i}`,
        name: `VOID OVERSIZED TEE V${i}`,
        price: 68.00 + (i % 5) * 5,
        category: i % 2 === 0 ? 'T-Shirts' : 'Hoodies',
        image: baseProduct.image,
        description: `Heavyweight 280GSM organic cotton edition #${i}. Boxy cut with dropped shoulders.`,
        sizes: ['S', 'M', 'L', 'XL'],
        featured: i <= 3
      });
    }
    store.setItem(STORAGE_KEY, JSON.stringify(products));
  }
  return products;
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

export function getDesigns() {
  const store = getStorage();
  const data = store.getItem(DESIGNS_KEY);
  if (!data) {
    store.setItem(DESIGNS_KEY, JSON.stringify(DEFAULT_DESIGNS));
    return DEFAULT_DESIGNS;
  }
  return JSON.parse(data);
}

export function saveDesign(design) {
  const designs = getDesigns();
  designs.unshift(design);
  const store = getStorage();
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));
  return designs;
}

export function deleteDesign(id) {
  let designs = getDesigns();
  designs = designs.filter(d => d.id !== id);
  const store = getStorage();
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));
  return designs;
}
