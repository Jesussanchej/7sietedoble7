import { getDesigns, saveDesign, deleteDesign, getCategories, saveCategory, getProducts, saveProduct, deleteProduct } from './store.js';

document.addEventListener('DOMContentLoaded', async () => {
    initAdminAuth();
});

async function initAdminAuth() {
    const overlay = document.getElementById('admin-auth-overlay');
    const content = document.getElementById('admin-dashboard-content');
    const loginForm = document.getElementById('admin-login-form');

    const isAuthed = sessionStorage.getItem('s7_admin_auth') === 'true';
    if (isAuthed) {
        if (overlay) overlay.style.display = 'none';
        if (content) content.style.display = 'block';
        await loadDashboard();
        return;
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const passInput = document.getElementById('admin-password-input');
            const pass = passInput ? passInput.value : '';

            if (pass === '7siete2026*') {
                sessionStorage.setItem('s7_admin_auth', 'true');
                if (overlay) overlay.style.display = 'none';
                if (content) content.style.display = 'block';
                await loadDashboard();
            } else {
                alert('Contraseña incorrecta. Acceso denegado.');
                if (passInput) passInput.value = '';
            }
        });
    }
}

window.logoutAdmin = function() {
    sessionStorage.removeItem('s7_admin_auth');
    location.reload();
};

async function loadDashboard() {
    await renderAdminDesigns();
    await renderAdminProducts();
    await renderCategoryDropdowns();
    initAdminDesignForm();
    initAdminProductForm();
    initCategoryForm();
}

async function renderAdminProducts() {
    const tbody = document.getElementById('admin-products-tbody');
    if (!tbody) return;

    const products = await getProducts();
    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:30px;">No hay camisetas base registradas. Sube la primera arriba.</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.image}" class="inventory-img" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'"></td>
            <td>
                <div style="font-weight:700;">${p.name}</div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${p.id}</div>
            </td>
            <td><span style="font-family:monospace; font-weight:700;">$${parseFloat(p.price).toFixed(2)}</span></td>
            <td>${(p.sizes || ['S', 'M', 'L', 'XL']).join(', ')}</td>
            <td>
                <button class="delete-prod-btn" onclick="window.removeAdminProduct('${p.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function initAdminProductForm() {
    const form = document.getElementById('add-product-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('prod-name').value.trim();
        const price = parseFloat(document.getElementById('prod-price').value);
        const fileInput = document.getElementById('prod-file-input');

        if (!name || isNaN(price)) {
            alert('Por favor ingresa nombre y precio válidos.');
            return;
        }

        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = async function(uploadEvent) {
                const base64Image = uploadEvent.target.result;
                await saveAndFinishProduct(name, price, base64Image, form);
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            const defaultImg = 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop';
            await saveAndFinishProduct(name, price, defaultImg, form);
        }
    });
}

async function saveAndFinishProduct(name, price, image, form) {
    const newProd = {
        id: 's7-' + Date.now().toString().slice(-4),
        name: name.toUpperCase(),
        price,
        category: 'T-Shirts',
        image,
        description: 'CAMISETA OVERSIZED DE ALGODÓN ORGÁNICO PESADO.',
        sizes: ['S', 'M', 'L', 'XL'],
        featured: true
    };

    await saveProduct(newProd);
    await renderAdminProducts();
    form.reset();
    alert('¡CAMISETA BASE AÑADIDA CON ÉXITO!');
}

window.removeAdminProduct = async function(id) {
    if (confirm('¿Estás seguro de eliminar esta camiseta base?')) {
        await deleteProduct(id);
        await renderAdminProducts();
    }
};

async function renderCategoryDropdowns() {
    const select = document.getElementById('design-category');
    if (!select) return;

    const categories = await getCategories();
    select.innerHTML = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

function initCategoryForm() {
    const form = document.getElementById('add-category-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('new-category-name');
        const catName = input.value.trim().toUpperCase();
        if (!catName) return;

        await saveCategory(catName);
        await renderCategoryDropdowns();
        input.value = '';
        alert(`¡Categoría "${catName}" añadida y lista para usarse!`);
    });
}

async function renderAdminDesigns() {
    const tbody = document.getElementById('admin-designs-tbody');
    const countEl = document.getElementById('admin-designs-count');
    if (!tbody) return;

    const designs = await getDesigns();
    if (countEl) countEl.textContent = designs.length;

    if (designs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:30px;">No hay diseños registrados.</td></tr>`;
        return;
    }

    tbody.innerHTML = designs.map(d => `
        <tr>
            <td><img src="${d.image}" class="inventory-img" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'"></td>
            <td>
                <div style="font-weight:700;">${d.name}</div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${d.id}</div>
            </td>
            <td><span style="padding: 4px 8px; border: 1px solid var(--border); font-size: 0.75rem;">${d.category}</span></td>
            <td style="max-width: 250px; font-size: 0.85rem; color: var(--text-muted);">${d.description}</td>
            <td>
                <button class="delete-prod-btn" onclick="window.removeAdminDesign('${d.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function initAdminDesignForm() {
    const form = document.getElementById('add-design-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('design-name').value.trim();
        const category = document.getElementById('design-category').value;
        const fileInput = document.getElementById('design-file-input');
        const imageUrlInput = document.getElementById('design-image').value.trim();
        const description = document.getElementById('design-desc').value.trim();

        if (!name || !description) {
            alert('Por favor completa el nombre y la descripción.');
            return;
        }

        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = async function(uploadEvent) {
                const base64Image = uploadEvent.target.result;
                await saveAndFinishDesign(name, category, base64Image, description, form);
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else if (imageUrlInput) {
            await saveAndFinishDesign(name, category, imageUrlInput, description, form);
        } else {
            alert('Por favor selecciona una imagen de tu computadora o ingresa una URL.');
        }
    });
}

async function saveAndFinishDesign(name, category, image, description, form) {
    const newDesign = {
        id: 'des-' + Date.now().toString().slice(-4),
        name: name.toUpperCase(),
        category: category.toUpperCase(),
        image,
        description: description.toUpperCase()
    };

    await saveDesign(newDesign);
    await renderAdminDesigns();
    form.reset();
    await renderCategoryDropdowns();
    alert('¡DISEÑO SUBIDO EXITOSAMENTE!');
}

window.removeAdminDesign = async function(id) {
    if (confirm('¿Estás seguro de eliminar este diseño de la galería?')) {
        await deleteDesign(id);
        await renderAdminDesigns();
    }
};
