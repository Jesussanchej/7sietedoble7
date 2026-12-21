import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://ltvyeacznltoyduetrha.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_o-RRQzPpu4tg-0AMLUK2ug_LLMONMIw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const FALLBACK_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Oversized Negra Premium',
    price: 18.00,
    category: 'Oversized',
    image: 'overzise_negra.jpeg',
    description: 'Algodón pesado 280 GSM, corte boxy fit estructurado.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 'prod-2',
    name: 'Oversized Blanca Clean',
    price: 18.00,
    category: 'Oversized',
    image: 'overzise_blaca.jpeg',
    description: 'Algodón orgánico blanco de alta densidad, tacto suave.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  }
];

const FALLBACK_DESIGNS = [
  {
    id: 'des-1',
    name: 'Camisa Blanca Classic',
    category: 'URBAN',
    image: 'camisa-blanca.jpeg',
    description: 'Diseño urbano minimalista exclusivo 7SD7.'
  },
  {
    id: 'des-2',
    name: 'Camisa Negra Dark',
    category: 'URBAN',
    image: 'camisa_negra.jpeg',
    description: 'Estética industrial nocturna.'
  },
  {
    id: 'des-3',
    name: 'Camisa Roja Bold',
    category: 'FUTBOL',
    image: 'camisa_roja.jpeg',
    description: 'Edición especial cultura futbolera.'
  },
  {
    id: 'des-4',
    name: 'Camisa Azul Ocean',
    category: 'SERIES',
    image: 'camisa_azul.jpeg',
    description: 'Inspiración cultura pop y series.'
  }
];

export async function getProducts() {
  try {
    const cached = localStorage.getItem('7sd7_cached_products');
    const { data, error } = await supabase.from('productos').select('*');
    if (error || !data || data.length === 0) {
      if (cached) return JSON.parse(cached);
      return FALLBACK_PRODUCTS;
    }
    const formatted = data.map(p => ({
      id: p.id,
      name: p.nombre,
      price: parseFloat(p.precio) || 0,
      category: p.texto_de_categoría || 'T-Shirts',
      image: p.texto_de_la_imagen,
      description: p.texto_descriptivo || '',
      sizes: p.tamaños || ['S', 'M', 'L', 'XL'],
      featured: p.booleano_destacado ?? true
    }));
    localStorage.setItem('7sd7_cached_products', JSON.stringify(formatted));
    return formatted;
  } catch (err) {
    const cached = localStorage.getItem('7sd7_cached_products');
    if (cached) return JSON.parse(cached);
    return FALLBACK_PRODUCTS;
  }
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

export async function getDesigns() {
  try {
    const cached = localStorage.getItem('7sd7_cached_designs');
    const { data, error } = await supabase.from('diseños_de_tablas').select('*');
    if (error || !data || data.length === 0) {
      if (cached) return JSON.parse(cached);
      return FALLBACK_DESIGNS;
    }
    const formatted = data.map(d => ({
      id: d.id,
      name: d.nombre,
      category: d.texto_de_categoría || 'General',
      image: d.texto_de_la_imagen,
      description: d.texto_descriptivo || ''
    }));
    localStorage.setItem('7sd7_cached_designs', JSON.stringify(formatted));
    return formatted;
  } catch (err) {
    const cached = localStorage.getItem('7sd7_cached_designs');
    if (cached) return JSON.parse(cached);
    return FALLBACK_DESIGNS;
  }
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
  try {
    const { data, error } = await supabase.from('categorias').select('nombre');
    if (error || !data || data.length === 0) return defaultCats;
    const cats = data.map(c => (c.nombre || '').trim().toUpperCase()).filter(Boolean);
    defaultCats.forEach(c => {
      if (!cats.includes(c)) cats.push(c);
    });
    return cats;
  } catch (err) {
    return defaultCats;
  }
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
