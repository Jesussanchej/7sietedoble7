import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://sxjqqbevafvkncavuttu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5JoGFEoPjY_JazGtdCfKYA_heEwrk0r';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const CATEGORIES_KEY = 's7_categories_v1';
const DEFAULT_CATEGORIES = ['Futbol', 'Series', 'Cantantes', 'Comiquitas', 'Urban'];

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

// --- PRODUCTS (100% Supabase Pure Cloud Direct) ---
export async function getProducts() {
  try {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) {
      return DEFAULT_PRODUCTS;
    }
    return data;
  } catch (err) {
    console.error('Supabase products fetch exception:', err);
    return DEFAULT_PRODUCTS;
  }
}

export async function saveProduct(product) {
  try {
    const { error } = await supabase.from('products').upsert([product]);
    if (error) {
      console.error('Supabase save product error:', error);
      alert('Error en Supabase: ' + (error.message || JSON.stringify(error)));
    }
  } catch (err) {
    console.error('Supabase save exception:', err);
    alert('Excepción de conexión con Supabase.');
  }
  return await getProducts();
}

export async function deleteProduct(id) {
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete product error:', error);
      alert('Error al eliminar en Supabase: ' + (error.message || JSON.stringify(error)));
    }
  } catch (err) {
    console.error('Supabase delete exception:', err);
  }
  return await getProducts();
}

// --- DESIGNS (100% Supabase Pure Cloud Direct) ---
export async function getDesigns() {
  try {
    const { data, error } = await supabase.from('designs').select('*').order('created_at', { ascending: false });
    if (error || !data) {
      console.error('Error fetching designs from Supabase:', error);
      return DEFAULT_DESIGNS;
    }
    return data;
  } catch (err) {
    console.error('Supabase designs exception:', err);
    return DEFAULT_DESIGNS;
  }
}

export async function saveDesign(design) {
  try {
    const { error } = await supabase.from('designs').upsert([design]);
    if (error) {
      console.error('Supabase save design error:', error);
      alert('Error al guardar diseño en Supabase: ' + (error.message || JSON.stringify(error)));
    }
  } catch (err) {
    console.error('Supabase design exception:', err);
    alert('Excepción de conexión con Supabase.');
  }
  return await getDesigns();
}

export async function deleteDesign(id) {
  try {
    const { error } = await supabase.from('designs').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete design error:', error);
      alert('Error al eliminar diseño en Supabase: ' + (error.message || JSON.stringify(error)));
    }
  } catch (err) {
    console.error('Supabase design delete exception:', err);
  }
  return await getDesigns();
}

// --- CATEGORIES ---
export function getCategories() {
  if (typeof localStorage !== 'undefined') {
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(data);
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategory(categoryName) {
  const categories = getCategories();
  const trimmed = categoryName.trim();
  if (trimmed && !categories.includes(trimmed)) {
    categories.push(trimmed);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
    }
  }
  return categories;
}
