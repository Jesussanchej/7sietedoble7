import { getProducts, saveProduct, deleteProduct } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    renderInventory();
    initAdminForm();
    initLivePreview();
});

// Custom Magnetic Cursor for Admin
function initCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function renderCursor() {
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
        requestAnimationFrame(renderCursor);
    }
    renderCursor();

    const interactives = document.querySelectorAll('a, button, input, select, textarea');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });
}

function initLivePreview() {
    const nameInput = document.getElementById('prod-name');
    const priceInput = document.getElementById('prod-price');
    const previewTitle = document.getElementById('preview-title-text');
    const previewPrice = document.getElementById('preview-price-text');

    if (nameInput && previewTitle) {
        nameInput.addEventListener('input', (e) => {
            previewTitle.textContent = e.target.value || 'NOMBRE DEL MODELO';
        });
    }

    if (priceInput && previewPrice) {
        priceInput.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            previewPrice.textContent = isNaN(val) ? '$0.00' : `$${val.toFixed(2)}`;
        });
    }
}

function renderInventory() {
    const tbody = document.getElementById('inventory-tbody');
    const statCount = document.getElementById('stat-count');
    const statValue = document.getElementById('stat-value');
    if (!tbody) return;

    const products = getProducts();
    if (statCount) statCount.textContent = products.length;

    let totalVal = products.reduce((acc, p) => acc + (parseFloat(p.price) || 0), 0);
    if (statValue) statValue.textContent = `$${totalVal.toFixed(2)}`;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:40px;">No hay productos registrados en el inventario.</td></tr>`;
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
            <td>${(p.sizes || ['S', 'M', 'L', 'XL']).join(', ')}</td>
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
        const badge = document.getElementById('prod-badge').value.trim() || 'Oversized';
        const image = document.getElementById('prod-image').value.trim();
        const description = document.getElementById('prod-desc').value.trim();

        const sizeCheckboxes = document.querySelectorAll('input[name="size"]:checked');
        const sizes = Array.from(sizeCheckboxes).map(cb => cb.value);

        if (!name || isNaN(price) || !image || !description || sizes.length === 0) {
            alert('Por favor completa todos los campos y selecciona al menos una talla.');
            return;
        }

        const newProduct = {
            id: 's7-' + Date.now().toString().slice(-4),
            name,
            price,
            category,
            badge,
            image,
            description,
            sizes,
            featured: true
        };

        saveProduct(newProduct);
        renderInventory();
        form.reset();
        document.getElementById('preview-title-text').textContent = 'NOMBRE DEL MODELO';
        document.getElementById('preview-price-text').textContent = '$0.00';
        alert('¡Modelo subido exitosamente y publicado en la tienda con sincronización instantánea!');
    });
}

window.removeProduct = function(id) {
    if (confirm('¿Estás seguro de eliminar este modelo del inventario global?')) {
        deleteProduct(id);
        renderInventory();
    }
}
