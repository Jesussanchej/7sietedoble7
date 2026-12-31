import { STORE_DATA } from './store-data.js';

async function fetchFromGitHub() {
  try {
    const response = await fetch(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/${FILE_PATH}?t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.designs) && Array.isArray(data.products)) {
        return { data, sha: null };
      }
    }
  } catch (err) {
    console.error('Error fetching store from GitHub:', err);
  }

  try {
    const localOverride = localStorage.getItem('s7_admin_store_cache');
    if (localOverride) return { data: JSON.parse(localOverride), sha: null };
  } catch (err) {
    console.error('Error reading local store cache:', err);
  }

  return { data: STORE_DATA, sha: null };
}

async function fetchShaFromGitHub(token) {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
      cache: 'no-store',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (!res.ok) return null;
    const jsonMeta = await res.json();
    return jsonMeta.sha;
  } catch (e) {
    return null;
  }
}

async function saveToGitHub(data, commitMessage) {
  try {
    let token = localStorage.getItem('7sd7_gh_token');
    if (!token) {
      token = prompt('Introduce tu GitHub Personal Access Token (PAT) para guardar cambios en GitHub:');
      if (token) {
        localStorage.setItem('7sd7_gh_token', token.trim());
      } else {
        throw new Error('Token requerido para guardar.');
      }
    }

    token = token.trim();
    let sha = await fetchShaFromGitHub(token);
    if (!sha) {
      localStorage.removeItem('7sd7_gh_token');
      throw new Error('Token inválido o sin permisos sobre el repositorio.');
    }

    const contentStr = JSON.stringify(data, null, 2);
    const contentBase64 = btoa(unescape(encodeURIComponent(contentStr)));

    let res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: commitMessage,
        content: contentBase64,
        sha: sha
      })
    });

    if (res.status === 409) {
      const freshSha = await fetchShaFromGitHub(token);
      if (!freshSha) throw new Error('GitHub cambió el archivo, pero no se pudo obtener su versión actual.');

      sha = freshSha;
      res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: commitMessage,
          content: contentBase64,
          sha
        })
      });
    }

    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.message || 'GitHub update failed');
    }

    try {
      localStorage.setItem('s7_admin_store_cache', JSON.stringify(data));
    } catch(e) {}

    return true;
  } catch (err) {
    console.error('Error saving to GitHub:', err);
    alert('Error al sincronizar con GitHub: ' + err.message);
    return false;
  }
}

const GITHUB_REPO = 'Jesussanchej/7sietedoble7';
const FILE_PATH = 'data/store.json';

export async function getProducts() {
  try {
    const { data } = await fetchFromGitHub();
    return data.products || [];
  } catch (err) {
    console.error('Error fetching products:', err);
    return [];
  }
}

export async function saveProduct(product) {
  const currentData = await getProducts();
  const index = currentData.findIndex(p => p.id === product.id);
  if (index > -1) {
    currentData[index]  = product;
  } else {
    currentData.push(product);
  }

  let fullStore = { products: currentData, designs: await getDesigns(), categories: await getCategories() };
  const success = await saveToGitHub(fullStore, `feat: update product ${product.name}`);
  if (success) {
    alert('¡Camiseta base guardada y sincronizada en GitHub con éxito! (Vercel la actualizará en segundos)');
    return fullStore.products;
  }
  return null;
}

export async function deleteProduct(id) {
  let products = await getProducts();
  products = products.filter(p => p.id !== id);
  let fullStore = { products, designs: await getDesigns(), categories: await getCategories() };
  const success = await saveToGitHub(fullStore, `feat: delete product ${id}`);
  return success ? fullStore.products : null;
}

export async function getDesigns() {
  try {
    const { data } = await fetchFromGitHub();
    return data.designs || [];
  } catch (err) {
    console.error('Error fetching designs:', err);
    return [];
  }
}

export async function saveDesign(design) {
  let designs = await getDesigns();
  const index = designs.findIndex(d => d.id === design.id);
  if (index > -1) {
    designs[index] = design;
  } else {
    designs.unshift(design);
  }

  let fullStore = { products: await getProducts(), designs, categories: await getCategories() };
  const success = await saveToGitHub(fullStore, `feat: update design ${design.name}`);
  if (success) {
    alert('¡Diseño publicado y sincronizado en GitHub con éxito! (Vercel la actualizará en segundos)');
    return fullStore.designs;
  }
  return null;
}

export async function deleteDesign(id) {
  let designs = await getDesigns();
  designs = designs.filter(d => d.id !== id);
  let fullStore = { products: await getProducts(), designs, categories: await getCategories() };
  const success = await saveToGitHub(fullStore, `feat: delete design ${id}`);
  if (!success) return null;

  try {
    localStorage.setItem('s7_admin_store_cache', JSON.stringify(fullStore));
  } catch (err) {}

  return fullStore.designs;
}

export async function getCategories() {
  const defaultCats = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  try {
    const { data } = await fetchFromGitHub();
    return data.categories || defaultCats;
  } catch (err) {
    return defaultCats;
  }
}

export async function saveCategory(categoryName) {
  const upperCat = categoryName.trim().toUpperCase();
  if (!upperCat) return await getCategories();

  let categories = await getCategories();
  if (!categories.includes(upperCat)) {
    categories.push(upperCat);
  }

  let fullStore = { products: await getProducts(), designs: await getDesigns(), categories };
  const success = await saveToGitHub(fullStore, `feat: add category ${upperCat}`);
  if (!success) return null;

  try {
    localStorage.setItem('s7_admin_store_cache', JSON.stringify(fullStore));
  } catch (err) {}

  return fullStore.categories;
}
