import { getProducts, saveProduct, deleteProduct } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
    renderInventory();
    initAdminForm();
});

function renderInventory() {
    const tbody = document.getElementById('inventory-tbody');
    const countEl = document.getElementById('inventory-count');
    if (!tbody) return;

    const products = getProducts();
    if (countEl) countEl.textContent = products.length;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:30px;">No hay productos registrados.</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.image}" class="inventory-img" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'"></td>
            <td>
                <div style="font-weight:700;">${p.name}</div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${p.id}</div>
            </td>
            <td>${p.category || 'T-Shirts'}</td>
            <td style="font-family:monospace;">$${parseFloat(p.price).toFixed(2)}</td>
            <td>
                <button class="delete-prod-btn" onclick="window.removeProduct('${p.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function initAdminForm() {
    const form = document.getElementById('add-product-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('prod-name').value.trim();
        const price = parseFloat(document.getElementById('prod-price').value);
        const category = document.getElementById('prod-category').value;
        const image = document.getElementById('prod-image').value.trim();
        const description = document.getElementById('prod-desc').value.trim();

        if (!name || isNaN(price) || !image || !description) {
            alert('Por favor completa todos los campos correctamente.');
            return;
        }

        const newProduct = {
            id: 's7-' + Date.now().toString().slice(-4),
            name,
            price,
            category,
            image,
            description,
            sizes: ['S', 'M', 'L', 'XL'],
            featured: true
        };

        saveProduct(newProduct);
        renderInventory();
        form.reset();
        alert('¡Modelo subido exitosamente y publicado en la tienda!');
    });
}

window.removeProduct = function(id) {
    if (confirm('¿Estás seguro de eliminar este modelo de la tienda?')) {
        deleteProduct(id);
        renderInventory();
    }
}
