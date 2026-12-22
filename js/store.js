const GITHUB_REPO = 'Jesussanchej/7sietedoble7';
const FILE_PATH = 'data/store.json';

// Get token from localStorage or prompt user securely in admin dashboard if missing
function getGitHubToken() {
  let token = localStorage.getItem('7sd7_gh_token');
  if (!token) {
    token = prompt('Introduce tu GitHub Personal Access Token (PAT) para conectar el panel a GitHub:');
    if (token) {
      localStorage.setItem('7sd7_gh_token', token.trim());
    }
  }
  return token || '';
}

async function fetchFromGitHub() {
  try {
    const token = getGitHubToken();
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (!res.ok) throw new Error('Failed to fetch from GitHub API');
    const jsonMeta = await res.json();
    const content = JSON.parse(decodeURIComponent(escape(atob(jsonMeta.content))));
    return { data: content, sha: jsonMeta.sha };
  } catch (err) {
    console.error('Error fetching from GitHub API, falling back to local file:', err);
    try {
      const res = await fetch('./data/store.json?' + Date.now());
      const data = await res.json();
      return { data, sha: null };
    } catch (e) {
      return { data: { products: [], designs: [], categories: ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'] }, sha: null };
    }
  }
}

async function saveToGitHub(data, commitMessage) {
  try {
    const token = getGitHubToken();
    const current = await fetchFromGitHub();
    const sha = current.sha;

    const contentStr = JSON.stringify(data, null, 2);
    const contentBase64 = btoa(unescape(encodeURIComponent(contentStr)));

    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${token}`,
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

export async function getProducts() {
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.products) return parsed.products;
    }
    const { data } = await fetchFromGitHub();
    return data.products || [];
  } catch (err) {
    console.error('Error fetching products:', err);
    return [];
  }
}

export async function saveProduct(product) {
  const { data } = await fetchFromGitHub();
  if (!data.products) data.products = [];
  const index = data.products.findIndex(p => p.id === product.id);
  if (index > -1) {
    data.products[index] = product;
  } else {
    data.products.push(product);
  }
  const success = await saveToGitHub(data, `feat: update product ${product.name}`);
  if (success) {
    alert('¡Camiseta base guardada y sincronizada en GitHub con éxito! (Vercel la actualizará en segundos)');
  }
  return data.products;
}

export async function deleteProduct(id) {
  const { data } = await fetchFromGitHub();
  if (!data.products) data.products = [];
  data.products = data.products.filter(p => p.id !== id);
  await saveToGitHub(data, `feat: delete product ${id}`);
  return data.products;
}

export async function getDesigns() {
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.designs) return parsed.designs;
    }
    const { data } = await fetchFromGitHub();
    return data.designs || [];
  } catch (err) {
    console.error('Error fetching designs:', err);
    return [];
  }
}

export async function saveDesign(design) {
  const { data } = await fetchFromGitHub();
  if (!data.designs) data.designs = [];
  const index = data.designs.findIndex(d => d.id === design.id);
  if (index > -1) {
    data.designs[index] = design;
  } else {
    data.designs.unshift(design);
  }
  const success = await saveToGitHub(data, `feat: update design ${design.name}`);
  if (success) {
    alert('¡Diseño publicado y sincronizado en GitHub con éxito! (Vercel lo actualizará en segundos)');
  }
  return data.designs;
}

export async function deleteDesign(id) {
  const { data } = await fetchFromGitHub();
  if (!data.designs) data.designs = [];
  data.designs = data.designs.filter(d => d.id !== id);
  await saveToGitHub(data, `feat: delete design ${id}`);
  return data.designs;
}

export async function getCategories() {
  const defaultCats = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const parsed = JSON.parse(override);
      if (parsed.categories) return parsed.categories;
    }
    const { data } = await fetchFromGitHub();
    return data.categories || defaultCats;
  } catch (err) {
    return defaultCats;
  }
}

export async function saveCategory(categoryName) {
  const upperCat = categoryName.trim().toUpperCase();
  if (!upperCat) return await getCategories();

  const { data } = await fetchFromGitHub();
  if (!data.categories) data.categories = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  if (!data.categories.includes(upperCat)) {
    data.categories.push(upperCat);
  }
  await saveToGitHub(data, `feat: add category ${upperCat}`);
  return data.categories;
}
