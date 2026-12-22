async function fetchFromGitHub() {
  try {
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
    return { data, sha: null };
  } catch (err) {
    console.error('Error fetching local store.json:', err);
    return { data: { products: [], designs: [], categories: ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'] }, sha: null };
  }
}

async function fetchShaFromGitHub(token) {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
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

    // Get current SHA using Bearer token format
    const sha = await fetchShaFromGitHub(token);
    if (!sha) {
      // If token failed or invalid, clear cache so user can re-enter
      localStorage.removeItem('7sd7_gh_token');
      throw new Error('Token inválido o sin permisos sobre el repositorio.');
    }

    const contentStr = JSON.stringify(data, null, 2);
    const contentBase64 = btoa(unescape(encodeURIComponent(contentStr)));

    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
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

    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(errJson.message || 'GitHub update failed');
    }

    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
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
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.products) return parsed.products;
    }
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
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

  // Fetch full store state
  let fullStore = { products: currentData, designs: await getDesigns(), categories: await getCategories() };
  const success = await saveToGitHub(fullStore, `feat: update product ${product.name}`);
  if (success) {
    alert('¡Camiseta base guardada y sincronizada en GitHub con éxito! (Vercel la actualizará en segundos)');
  }
  return fullStore.products;
}

export async function deleteProduct(id) {
  let products = await getProducts();
  products = products.filter(p => p.id !== id);
  let fullStore = { products, designs: await getDesigns(), categories: await getCategories() };
  await saveToGitHub(fullStore, `feat: delete product ${id}`);
  return fullStore.products;
}

export async function getDesigns() {
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.designs) return parsed.designs;
    }
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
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
    alert('¡Diseño publicado y sincronizado en GitHub con éxito! (Vercel lo actualizará en segundos)');
  }
  return fullStore.designs;
}

export async function deleteDesign(id) {
  let designs = await getDesigns();
  designs = designs.filter(d => d.id !== id);
  let fullStore = { products: await getProducts(), designs, categories: await getCategories() };
  await saveToGitHub(fullStore, `feat: delete design ${id}`);
  return fullStore.designs;
}

export async function getCategories() {
  const defaultCats = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.categories) return parsed.categories;
    }
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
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
  await saveToGitHub(fullStore, `feat: add category ${upperCat}`);
  return fullStore.categories;
}
