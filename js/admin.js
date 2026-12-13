import { getDesigns, saveDesign, deleteDesign } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
    renderAdminDesigns();
    initAdminDesignForm();
});

function renderAdminDesigns() {
    const tbody = document.getElementById('admin-designs-tbody');
    const countEl = document.getElementById('admin-designs-count');
    if (!tbody) return;

    const designs = getDesigns();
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

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('design-name').value.trim();
        const category = document.getElementById('design-category').value;
        const image = document.getElementById('design-image').value.trim();
        const description = document.getElementById('design-desc').value.trim();

        if (!name || !image || !description) {
            alert('Por favor completa todos los campos del diseño.');
            return;
        }

        const newDesign = {
            id: 'des-' + Date.now().toString().slice(-4),
            name,
            category,
            image,
            description
        };

        saveDesign(newDesign);
        renderAdminDesigns();
        form.reset();
        alert('¡Diseño subido exitosamente a la galería!');
    });
}

window.removeAdminDesign = function(id) {
    if (confirm('¿Estás seguro de eliminar este diseño de la galería?')) {
        deleteDesign(id);
        renderAdminDesigns();
    }
}
