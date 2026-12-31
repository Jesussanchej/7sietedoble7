import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://ltvyeacznltoyduetrha.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_o-RRQzPpu4tg-0AMLUK2ug_LLMONMIw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function getProducts() {
  const { data, error } = await supabase.from('productos').select('*');
  if (error || !data) {
    console.error('Error fetching products from Supabase:', error);
    return [];
  }
  return data.map(p => ({
    id: p.id,
    name: p.nombre,
    price: parseFloat(p.precio) || 0,
    category: p.texto_de_categoría || 'T-Shirts',
    image: p.texto_de_la_imagen,
    description: p.texto_descriptivo || '',
    sizes: p.tamaños || ['S', 'M', 'L', 'XL'],
    featured: p.booleano_destacado ?? true
  }));
}

export async function saveProduct(product) {
  const row = {
    id: product.id,
    nombre: product.name,
    precio: product.price,
    texto_de_categoría: product.category,
    texto_de_la_imagen: product.image,
    texto_descriptivo: product.description,
    tamaños: product.sizes,
    booleano_destacado: product.featured
  };
  const { error } = await supabase.from('productos').upsert(row);
  if (error) console.error('Error saving product to Supabase:', error);
  return await getProducts();
}

export async function deleteProduct(id) {
  const { error } = await supabase.from('productos').delete().eq('id', id);
  if (error) console.error('Error deleting product from Supabase:', error);
  return await getProducts();
}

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
  }
];

export async function getDesigns() {
  const { data, error } = await supabase.from('diseños_de_tablas').select('*');
  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching designs from Supabase:', error);
    // Fallback or automatic seed if table is empty in Supabase
    return DEFAULT_DESIGNS;
  }
  return data.map(d => ({
    id: d.id,
    name: d.nombre,
    category: d.texto_de_categoría || 'General',
    image: d.texto_de_la_imagen,
    description: d.texto_descriptivo || ''
  }));
}

export async function saveDesign(design) {
  const row = {
    id: design.id,
    nombre: design.name,
    texto_de_categoría: design.category,
    texto_de_la_imagen: design.image,
    texto_descriptivo: design.description
  };
  const { error } = await supabase.from('diseños_de_tablas').upsert(row);
  if (error) console.error('Error saving design to Supabase:', error);
  return await getDesigns();
}

export async function deleteDesign(id) {
  const { error } = await supabase.from('diseños_de_tablas').delete().eq('id', id);
  if (error) console.error('Error deleting design from Supabase:', error);
  return await getDesigns();
}

export async function getCategories() {
  const defaultCats = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  const { data, error } = await supabase.from('categorias').select('nombre');

  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching categories from table categorias:', error);
    return defaultCats;
  }

  const cats = data.map(c => (c.nombre || '').trim().toUpperCase()).filter(Boolean);
  defaultCats.forEach(c => {
    if (!cats.includes(c)) cats.push(c);
  });
  return cats;
}

export async function saveCategory(categoryName) {
  const upperCat = categoryName.trim().toUpperCase();
  if (!upperCat) return await getCategories();

  const row = {
    id: 'cat-' + Date.now().toString().slice(-6),
    nombre: upperCat
  };

  const { error } = await supabase.from('categorias').upsert(row, { onConflict: 'nombre' });
  if (error) {
    console.error('Error saving category to table categorias:', error);
  }
  return await getCategories();
}
