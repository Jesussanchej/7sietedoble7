import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://sxjqqbevafvkncavuttu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5JoGFEoPjY_JazGtdCfKYA_heEwrk0r';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const STORAGE_KEY = 's7_products_v1';
const DESIGNS_KEY = 's7_designs_v1';
const CATEGORIES_KEY = 's7_categories_v1';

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

const DEFAULT_CATEGORIES = ['Futbol', 'Series', 'Cantantes', 'Comiquitas', 'Urban'];
const DEFAULT_DESIGNS = [];

function getStorage() {
  if (typeof localStorage !== 'undefined') {
    return localStorage;
  }
  return {
    getItem: (key) => null,
    setItem: (key, val) => {},
    removeItem: (key) => {}
  };
}

// --- PRODUCTS (Robust Local First + Background Sync) ---
export function getProducts() {
  const store = getStorage();
  const local = store.getItem(STORAGE_KEY);
  let parsed = local ? JSON.parse(local) : DEFAULT_PRODUCTS;

  supabase.from('products').select('*').then(({ data, error }) => {
    if (!error && data && data.length > 0) {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
      if (typeof window.renderProducts === 'function') {
        window.renderProducts();
      }
    }
  }).catch(err => console.error('Supabase fetch error:', err));

  return parsed;
}

export function saveProduct(product) {
  const store = getStorage();
  let products = getProducts();
  const existingIdx = products.findIndex(p => p.id === product.id);
  if (existingIdx >= 0) {
    products[existingIdx] = product;
  } else {
    products.unshift(product);
  }
  store.setItem(STORAGE_KEY, JSON.stringify(products));

  // Sync to Supabase in background without blocking UI or throwing alerts
  supabase.from('products').upsert([product]).then(({ error }) => {
    if (error) console.error('Supabase background upsert warning:', error);
  }).catch(err => console.error('Supabase background connection warning:', err));

  return products;
}

export function deleteProduct(id) {
  const store = getStorage();
  let products = getProducts().filter(p => p.id !== id);
  store.setItem(STORAGE_KEY, JSON.stringify(products));

  supabase.from('products').delete().eq('id', id).then(({ error }) => {
    if (error) console.error('Supabase background delete warning:', error);
  }).catch(err => console.error('Supabase background delete warning:', err));

  return products;
}

// --- DESIGNS (Robust Local First + Background Sync) ---
export function getDesigns() {
  const store = getStorage();
  const local = store.getItem(DESIGNS_KEY);
  let parsed = local ? JSON.parse(local) : DEFAULT_DESIGNS;

  supabase.from('designs').select('*').then(({ data, error }) => {
    if (!error && data && data.length > 0) {
      store.setItem(DESIGNS_KEY, JSON.stringify(data));
      if (typeof window.renderCategorizedDesigns === 'function') {
        window.renderCategorizedDesigns();
      }
    }
  }).catch(err => console.error('Supabase designs fetch error:', err));

  return parsed;
}

export function saveDesign(design) {
  const store = getStorage();
  let designs = getDesigns();
  const existingIdx = designs.findIndex(d => d.id === design.id);
  if (existingIdx >= 0) {
    designs[existingIdx] = design;
  } else {
    designs.unshift(design);
  }
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));

  supabase.from('designs').upsert([design]).then(({ error }) => {
    if (error) console.error('Supabase design upsert warning:', error);
  }).catch(err => console.error('Supabase design connection warning:', err));

  return designs;
}

export function deleteDesign(id) {
  const store = getStorage();
  let designs = getDesigns().filter(d => d.id !== id);
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));

  supabase.from('designs').delete().eq('id', id).then(({ error }) => {
    if (error) console.error('Supabase design delete warning:', error);
  }).catch(err => console.error('Supabase design delete warning:', err));

  return designs;
}

// --- CATEGORIES ---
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
