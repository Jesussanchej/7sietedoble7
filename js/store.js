export async function getProducts() {
  try {
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
    return data.products || [];
  } catch (err) {
    console.error('Error fetching products from JSON:', err);
    return [];
  }
}

export async function saveProduct(product) {
  try {
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
    const index = data.products.findIndex(p => p.id === product.id);
    if (index > -1) {
      data.products[index] = product;
    } else {
      data.products.push(product);
    }
    // In static JSON mode, save to localStorage as override and alert instructions
    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
    alert('¡Cambio guardado localmente! Nota: Como usas almacenamiento estático en GitHub, recuerda actualizar el archivo data/store.json en tu repositorio si deseas que sea permanente para todo el mundo.');
    return data.products;
  } catch (err) {
    console.error('Error saving product:', err);
    return [];
  }
}

export async function deleteProduct(id) {
  try {
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
    data.products = data.products.filter(p => p.id !== id);
    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
    return data.products;
  } catch (err) {
    console.error('Error deleting product:', err);
    return [];
  }
}

export async function getDesigns() {
  try {
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      const data = JSON.parse(override);
      if (data.designs) return data.designs;
    }
    const res = await fetch('./data/store.json?' + Date.now());
    const data = await res.json();
    return data.designs || [];
  } catch (err) {
    console.error('Error fetching designs from JSON:', err);
    return [];
  }
}

export async function saveDesign(design) {
  try {
    let data;
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      data = JSON.parse(override);
    } else {
      const res = await fetch('./data/store.json?' + Date.now());
      data = await res.json();
    }
    const index = data.designs.findIndex(d => d.id === design.id);
    if (index > -1) {
      data.designs[index] = design;
    } else {
      data.designs.unshift(design);
    }
    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
    return data.designs;
  } catch (err) {
    console.error('Error saving design:', err);
    return [];
  }
}

export async function deleteDesign(id) {
  try {
    let data;
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      data = JSON.parse(override);
    } else {
      const res = await fetch('./data/store.json?' + Date.now());
      data = await res.json();
    }
    data.designs = data.designs.filter(d => d.id !== id);
    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
    return data.designs;
  } catch (err) {
    console.error('Error deleting design:', err);
    return [];
  }
}

export async function getCategories() {
  const defaultCats = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
  try {
    const override = localStorage.getItem('7sd7_override_store');
    let data;
    if (override) {
      data = JSON.parse(override);
    } else {
      const res = await fetch('./data/store.json?' + Date.now());
      data = await res.json();
    }
    const cats = (data.categories || defaultCats).map(c => c.trim().toUpperCase());
    return cats;
  } catch (err) {
    return defaultCats;
  }
}

export async function saveCategory(categoryName) {
  const upperCat = categoryName.trim().toUpperCase();
  if (!upperCat) return await getCategories();

  try {
    let data;
    const override = localStorage.getItem('7sd7_override_store');
    if (override) {
      data = JSON.parse(override);
    } else {
      const res = await fetch('./data/store.json?' + Date.now());
      data = await res.json();
    }
    if (!data.categories) data.categories = ['FUTBOL', 'SERIES', 'CANTANTES', 'COMIQUITAS', 'URBAN'];
    if (!data.categories.includes(upperCat)) {
      data.categories.push(upperCat);
    }
    localStorage.setItem('7sd7_override_store', JSON.stringify(data));
    return data.categories;
  } catch (err) {
    console.error('Error saving category:', err);
    return await getCategories();
  }
}
