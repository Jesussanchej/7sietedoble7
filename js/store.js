import { STORE_DATA } from './store-data.js';

const GITHUB_REPO = 'Jesussanchej/7sietedoble7';
const FILE_PATH = 'data/store.json';
const DESIGN_LOTS_PATH = 'data/design-lots';
const LOT_SIZE = 10;

let storeRequest = null;
let designIndexRequest = null;
const designLotRequests = new Map();

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'force-cache' });
  if (!response.ok) throw new Error(`No se pudo cargar ${url}`);
  return response.json();
}

async function fetchGitHubFile(path) {
  const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github.v3+json'
    }
  });
  if (!response.ok) throw new Error(`No se pudo leer ${path}`);
  return response.json();
}

async function fetchShaFromGitHub(path) {
  try {
    const metadata = await fetchGitHubFile(path);
    return metadata.sha;
  } catch (err) {
    return null;
  }
}

async function putGitHubFile(path, data, commitMessage) {
  let token = localStorage.getItem('7sd7_gh_token');
  if (!token) {
    token = prompt('Introduce tu GitHub Personal Access Token (PAT) para guardar cambios en GitHub:');
    if (!token) throw new Error('Token requerido para guardar.');
    localStorage.setItem('7sd7_gh_token', token.trim());
  }

  token = token.trim();
  let sha = await fetchShaFromGitHub(path);
  if (!sha) {
    localStorage.removeItem('7sd7_gh_token');
    throw new Error('Token inválido o sin permisos sobre el repositorio.');
  }

  const content = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
  let response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message: commitMessage, content, sha })
  });

  if (response.status === 409) {
    sha = await fetchShaFromGitHub(path);
    if (!sha) throw new Error('GitHub cambió el archivo, pero no se pudo obtener su versión actual.');
    response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: commitMessage, content, sha })
    });
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'GitHub update failed');
  }

  return true;
}

async function fetchStoreFromGitHub() {
  if (storeRequest) return storeRequest;
  storeRequest = (async () => {
    try {
      const cached = localStorage.getItem('s7_admin_store_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.categories)) {
          return parsed;
        }
      }
    } catch (err) {}

    try {
      const data = await fetchJson(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/${FILE_PATH}`);
      if (data && Array.isArray(data.products) && Array.isArray(data.categories)) {
        try {
          localStorage.setItem('s7_admin_store_cache', JSON.stringify(data));
        } catch (err) {}
        return data;
      }
    } catch (err) {
      console.error('Error fetching store:', err);
    }

    return STORE_DATA;
  })();
  return storeRequest;
}

async function fetchDesignIndex() {
  if (designIndexRequest) return designIndexRequest;
  designIndexRequest = (async () => {
    try {
      const cached = localStorage.getItem('s7_design_lots_index');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.lots)) return parsed;
      }
    } catch (err) {}

    const index = await fetchJson(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/${DESIGN_LOTS_PATH}/index.json`);
    try {
      localStorage.setItem('s7_design_lots_index', JSON.stringify(index));
    } catch (err) {}
    return index;
  })();
  return designIndexRequest;
}

async function fetchDesignLot(lot) {
  const key = lot.file;
  if (designLotRequests.has(key)) return designLotRequests.get(key);

  const request = fetchJson(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/${DESIGN_LOTS_PATH}/${key}`)
    .catch(async () => {
      const cached = localStorage.getItem(`s7_design_lot_${key}`);
      if (cached) return JSON.parse(cached);
      throw new Error(`No se pudo cargar ${key}`);
    })
    .then(data => {
      try {
        localStorage.setItem(`s7_design_lot_${key}`, JSON.stringify(data));
      } catch (err) {}
      return data;
    });

  designLotRequests.set(key, request);
  return request;
}

export async function getInstantStore() {
  try {
    const cached = localStorage.getItem('s7_admin_store_cache');
    if (cached) return JSON.parse(cached);
  } catch (err) {}
  return STORE_DATA;
}

export async function getDesignIndex() {
  try {
    return await fetchDesignIndex();
  } catch (err) {
    return { lotSize: LOT_SIZE, lots: [{ file: 'lot-000.json', count: 0 }], total: 0 };
  }
}

export async function getDesignLot(page = 0) {
  const index = await fetchDesignIndex();
  const lot = index.lots[page];
  if (!lot) return [];
  return fetchDesignLot(lot);
}

export async function getDesignPages(limit = 10) {
  const index = await fetchDesignIndex();
  const pages = index.lots.slice(0, limit);
  const values = await Promise.all(pages.map(fetchDesignLot));
  return values.flat();
}

export async function getDesigns() {
  const index = await fetchDesignIndex();
  const values = await Promise.all(index.lots.map(fetchDesignLot));
  return values.flat();
}

export async function getProducts() {
  const data = await fetchStoreFromGitHub();
  return data.products || [];
}

export async function getCategories() {
  const data = await fetchStoreFromGitHub();
  return data.categories || ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
}

async function saveDesignLots(designs, commitMessage) {
  const chunks = [];
  for (let i = 0; i < designs.length; i += LOT_SIZE) {
    chunks.push(designs.slice(i, i + LOT_SIZE));
  }

  const index = {
    lotSize: LOT_SIZE,
    lots: chunks.map((chunk, i) => ({ file: `lot-${String(i).padStart(3, '0')}.json`, count: chunk.length })),
    total: designs.length
  };

  await putGitHubFile(`${DESIGN_LOTS_PATH}/index.json`, index, commitMessage);
  for (let i = 0; i < chunks.length; i += 1) {
    await putGitHubFile(`${DESIGN_LOTS_PATH}/${index.lots[i].file}`, chunks[i], commitMessage);
  }

  try {
    localStorage.setItem('s7_design_lots_index', JSON.stringify(index));
    index.lots.forEach((lot, i) => {
      localStorage.setItem(`s7_design_lot_${lot.file}`, JSON.stringify(chunks[i]));
    });
  } catch (err) {}

  designIndexRequest = Promise.resolve(index);
  designLotRequests.clear();
  return index;
}

export async function saveDesign(design) {
  const designs = await getDesigns();
  const index = designs.findIndex(d => d.id === design.id);
  if (index >= 0) designs[index] = design;
  else designs.unshift(design);

  try {
    await saveDesignLots(designs, `feat: update design ${design.name}`);
    alert('¡Diseño publicado y sincronizado en GitHub con éxito!');
    return designs;
  } catch (err) {
    console.error(err);
    alert('Error al sincronizar el diseño: ' + err.message);
    return null;
  }
}

export async function deleteDesign(id) {
  const designs = (await getDesigns()).filter(d => d.id !== id);
  try {
    await saveDesignLots(designs, `feat: delete design ${id}`);
    return designs;
  } catch (err) {
    console.error(err);
    alert('Error al eliminar el diseño: ' + err.message);
    return null;
  }
}

export async function saveProduct(product) {
  const data = await fetchStoreFromGitHub();
  const products = data.products || [];
  const index = products.findIndex(p => p.id === product.id);
  if (index >= 0) products[index] = product;
  else products.push(product);
  const fullStore = { products, categories: data.categories || [], designs: [] };
  try {
    await putGitHubFile(FILE_PATH, fullStore, `feat: update product ${product.name}`);
    alert('¡Camiseta base guardada y sincronizada en GitHub con éxito!');
    return products;
  } catch (err) {
    console.error(err);
    alert('Error al sincronizar la camiseta: ' + err.message);
    return null;
  }
}

export async function deleteProduct(id) {
  const data = await fetchStoreFromGitHub();
  const products = (data.products || []).filter(p => p.id !== id);
  const fullStore = { products, categories: data.categories || [], designs: [] };
  try {
    await putGitHubFile(FILE_PATH, fullStore, `feat: delete product ${id}`);
    return products;
  } catch (err) {
    console.error(err);
    alert('Error al eliminar la camiseta: ' + err.message);
    return null;
  }
}

export async function saveCategory(categoryName) {
  const upper = categoryName.trim().toUpperCase();
  if (!upper) return getCategories();
  const data = await fetchStoreFromGitHub();
  const categories = data.categories || [];
  if (!categories.includes(upper)) categories.push(upper);
  const fullStore = { products: data.products || [], categories, designs: [] };
  await putGitHubFile(FILE_PATH, fullStore, `feat: add category ${upper}`);
  return categories;
}
