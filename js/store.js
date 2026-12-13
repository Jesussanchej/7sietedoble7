const STORAGE_KEY = 's7_products_v1';
const DESIGNS_KEY = 's7_designs_v1';
const CART_KEY = 's7_cart_v1';

const DEFAULT_PRODUCTS = [
  {
    id: 's7-01',
    name: 'OVERSIZED HEAVYWEIGHT TEE - BLANCO',
    price: 65.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
    description: 'Algodón pesado 280GSM. Corte caja (*boxy fit*) con hombros caídos y tacto ultra suave.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-02',
    name: 'OVERSIZED HEAVYWEIGHT TEE - NEGRO',
    price: 65.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    description: 'Negro absoluto 280GSM. Algodón premium pre-encogido de alta densidad.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-03',
    name: 'BOXING OVERSIZED TEE - GRIS',
    price: 70.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1000&auto=format&fit=crop',
    description: 'Gris melange estilo vintage de alto gramaje con cuello reforzado de 3cm.',
    sizes: ['M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-04',
    name: 'URBAN HEAVYWEIGHT TEE - VERDE',
    price: 70.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop',
    description: 'Tono oliva lavado a la piedra, silueta ancha y moderna.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  }
];
const DEFAULT_DESIGNS = [];

const CATEGORIES_KEY = 's7_categories_v1';
const DEFAULT_CATEGORIES = ['Futbol', 'Series', 'Cantantes', 'Comiquitas', 'Urban'];

export function getCategories() {
  const store = getStorage();
  const data = store.getItem(CATEGORIES_KEY);
  if (!data) {
    store.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  return JSON.parse(data);
}

export function saveCategory(categoryName) {
  const categories = getCategories();
  const trimmed = categoryName.trim();
  if (trimmed && !categories.includes(trimmed)) {
    categories.push(trimmed);
    const store = getStorage();
    store.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  }
  return categories;
}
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
