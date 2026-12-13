import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://sxjqqbevafvkncavuttu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5JoGFEoPjY_JazGtdCfKYA_heEwrk0r';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const CATEGORIES_KEY = 's7_categories_v1';
const DEFAULT_CATEGORIES = ['Futbol', 'Series', 'Cantantes', 'Comiquitas', 'Urban'];

// --- PRODUCTS (100% Supabase Pure Cloud) ---
export async function getProducts() {
  try {
    const { data, error } = await supabase.from('products').select('*');
    if (error || !data) {
      console.error('Error fetching products from Supabase:', error);
      return [];
    }
    return data;
  } catch (err) {
    console.error('Supabase connection exception:', err);
    return [];
  }
}

export async function saveProduct(product) {
  try {
    const { error } = await supabase.from('products').upsert([product]);
    if (error) {
      console.error('Supabase save product error:', error);
      alert('Error al guardar en Supabase: ' + (error.message || JSON.stringify(error)));
    }
  } catch (err) {
    console.error('Supabase save exception:', err);
  }
  return await getProducts();
}

export async function deleteProduct(id) {
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete product error:', error);
    }
  } catch (err) {
    console.error('Supabase delete exception:', err);
  }
  return await getProducts();
}

// --- DESIGNS (100% Supabase Pure Cloud) ---
export async function getDesigns() {
  try {
    const { data, error } = await supabase.from('designs').select('*');
    if (error || !data) {
      console.error('Error fetching designs from Supabase:', error);
      return [];
    }
    return data;
  } catch (err) {
    console.error('Supabase designs exception:', err);
    return [];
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
  }
  return await getDesigns();
}

export async function deleteDesign(id) {
  try {
    const { error } = await supabase.from('designs').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete design error:', error);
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
