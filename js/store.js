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

// --- PRODUCTS (Direct Supabase Async First) ---
export function getProducts() {
  const store = getStorage();
  const local = store.getItem(STORAGE_KEY);
  let parsed = local ? JSON.parse(local) : DEFAULT_PRODUCTS;

  // Real-time fetch from Supabase
  supabase.from('products').select('*').then(({ data, error }) => {
    if (!error && data) {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
      // If products grid is rendered, re-render if function exists
      if (typeof window.renderProducts === 'function') {
        window.renderProducts();
      }
    }
  }).catch(err => console.error('Supabase products fetch error:', err));

  return parsed;
}

export async function saveProduct(product) {
  const store = getStorage();
  try {
    const { error } = await supabase.from('products').upsert([product]);
    if (error) {
      console.error('Supabase upsert error:', error);
      alert('Error al guardar en Supabase: ' + (error.message || JSON.stringify(error)));
    } else {
      const { data } = await supabase.from('products').select('*');
      if (data) {
        store.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    }
  } catch (err) {
    console.error('Supabase connection error:', err);
  }

  // Also update local
  let products = getProducts();
  const existingIdx = products.findIndex(p => p.id === product.id);
  if (existingIdx >= 0) {
    products[existingIdx] = product;
  } else {
    products.unshift(product);
  }
  store.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

export async function deleteProduct(id) {
  const store = getStorage();
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) console.error('Supabase delete error:', error);
    const { data } = await supabase.from('products').select('*');
    if (data) {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch (err) {
    console.error('Supabase delete connection error:', err);
  }

  let products = getProducts().filter(p => p.id !== id);
  store.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

// --- DESIGNS (Direct Supabase Async First) ---
export function getDesigns() {
  const store = getStorage();
  const local = store.getItem(DESIGNS_KEY);
  let parsed = local ? JSON.parse(local) : DEFAULT_DESIGNS;

  supabase.from('designs').select('*').then(({ data, error }) => {
    if (!error && data) {
      store.setItem(DESIGNS_KEY, JSON.stringify(data));
      if (typeof window.renderCategorizedDesigns === 'function') {
        window.renderCategorizedDesigns();
      }
    }
  }).catch(err => console.error('Supabase designs fetch error:', err));

  return parsed;
}

export async function saveDesign(design) {
  const store = getStorage();
  try {
    const { error } = await supabase.from('designs').upsert([design]);
    if (error) {
      console.error('Supabase design upsert error:', error);
      alert('Error al guardar diseño en Supabase: ' + (error.message || JSON.stringify(error)));
    } else {
      const { data } = await supabase.from('designs').select('*');
      if (data) {
        store.setItem(DESIGNS_KEY, JSON.stringify(data));
      }
    }
  } catch (err) {
    console.error('Supabase design connection error:', err);
  }

  let designs = getDesigns();
  const existingIdx = designs.findIndex(d => d.id === design.id);
  if (existingIdx >= 0) {
    designs[existingIdx] = design;
  } else {
    designs.unshift(design);
  }
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));
  return designs;
}

export async function deleteDesign(id) {
  const store = getStorage();
  try {
    const { error } = await supabase.from('designs').delete().eq('id', id);
    if (error) console.error('Supabase design delete error:', error);
    const { data } = await supabase.from('designs').select('*');
    if (data) {
      store.setItem(DESIGNS_KEY, JSON.stringify(data));
    }
  } catch (err) {
    console.error('Supabase design delete connection error:', err);
  }

  let designs = getDesigns().filter(d => d.id !== id);
  store.setItem(DESIGNS_KEY, JSON.stringify(designs));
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
