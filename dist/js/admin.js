import { getDesigns, saveDesign, deleteDesign, getCategories, saveCategory, getProducts, saveProduct, deleteProduct } from './store.js';

let formEditDesignId = null;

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
        initAdminProductForm();
        initCategoryForm();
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
                initAdminProductForm();
                initCategoryForm();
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
}

async function renderAdminProducts() {
    const tbody = document.getElementById('admin-products-tbody');
    const countEl = document.getElementById('admin-products-count');
    if (!tbody) return;

    const products = await getProducts();
    if (countEl) countEl.textContent = products.length;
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

    const savedProducts = await saveProduct(newProd);
    if (!savedProducts) return;
    await renderAdminProducts();
    form.reset();
    alert('¡CAMISETA BASE AÑADIDA CON ÉXITO!');
}

window.removeAdminProduct = async function(id) {
    if (confirm('¿Estás seguro de eliminar esta camiseta base?')) {
        const remainingProducts = await deleteProduct(id);
        if (!remainingProducts) return;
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

        const savedCategories = await saveCategory(catName);
        if (!savedCategories) return;

        const select = document.getElementById('design-category');
        if (select) {
            select.innerHTML = savedCategories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
            select.value = catName;
        }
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
                <button class="delete-prod-btn" style="border-color:#4ade80;color:#4ade80;margin-right:6px;" onclick="window.editAdminDesign('${d.id}')">Editar</button>
                <button class="delete-prod-btn" onclick="window.removeAdminDesign('${d.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function initAdminDesignForm() {
    const form = document.getElementById('add-design-form');
    if (!form) return;

    const fileInput = document.getElementById('design-file-input');
    const removeBgBtn = document.getElementById('remove-bg-btn');
    const smartCropBtn = document.getElementById('smart-crop-btn');
    const invertBgBtn = document.getElementById('invert-bg-btn');
    const statusDiv = document.getElementById('bg-remove-status');
    const previewContainer = document.getElementById('design-preview-container');
    const previewImg = document.getElementById('design-preview-img');

    let originalFile = null;
    let historyStack = [];

    function pushHistory(fileObj) {
        if (!fileObj) return;
        historyStack.push(fileObj);
        if (historyStack.length > 10) historyStack.shift();
        const undoBgBtn = document.getElementById('undo-bg-btn');
        if (undoBgBtn) undoBgBtn.style.display = 'block';
    }

    if (fileInput && removeBgBtn && smartCropBtn && invertBgBtn) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                originalFile = e.target.files[0];
                const objectUrl = URL.createObjectURL(originalFile);
                if (previewImg && previewContainer) {
                    previewImg.src = objectUrl;
                    previewContainer.style.display = 'flex';
                }
                removeBgBtn.style.display = 'block';
                smartCropBtn.style.display = 'block';
                invertBgBtn.style.display = 'block';
                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo IA';
                if (statusDiv) {
                    statusDiv.style.display = 'block';
                    statusDiv.textContent = 'Imagen lista. Usa los botones para editar.';
                    statusDiv.style.color = 'var(--text-muted)';
                }
            } else {
                removeBgBtn.style.display = 'none';
                smartCropBtn.style.display = 'none';
                invertBgBtn.style.display = 'none';
                if (previewContainer) previewContainer.style.display = 'none';
                if (statusDiv) statusDiv.style.display = 'none';
            }
        });

        removeBgBtn.addEventListener('click', async () => {
            if (!fileInput.files || !fileInput.files[0]) return;
            const file = fileInput.files[0];
            const engineSelect = document.getElementById('bg-engine-select');
            const engine = engineSelect ? engineSelect.value : 'isnet';

            try {
                removeBgBtn.disabled = true;
                statusDiv.style.display = 'block';
                statusDiv.style.color = '#4ade80';

                let imageBlob = null;

                // Ejecución directa de los motores de borrado local avanzado según la opción seleccionada
                statusDiv.style.display = 'block';
                statusDiv.style.color = '#4ade80';

                if (engine === 'flood') {
                    statusDiv.textContent = '💧 Aplicando Inundación Inteligente desde los bordes...';
                } else if (engine === 'light') {
                    statusDiv.textContent = '☀️ Aplicando Limpieza de Fondo Claro / Brillo general...';
                } else if (engine === 'dark') {
                    statusDiv.textContent = '🌙 Aplicando Limpieza de Fondo Oscuro...';
                } else if (engine === 'perimeter') {
                    statusDiv.textContent = '🛡️ Aplicando Recorte Perimetral Seguro (100% protege colores internos)...';
                } else {
                    statusDiv.textContent = '⚡ Procesando con motor inteligente...';
                }

                imageBlob = await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0);
                        const width = canvas.width;
                        const height = canvas.height;
                        const imgData = ctx.getImageData(0, 0, width, height);
                        const data = imgData.data;

                        // Muestreo de esquinas/bordes para detectar color de fondo
                        const samplePoints = [
                            [0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1],
                            [Math.floor(width / 2), 0], [Math.floor(width / 2), height - 1],
                            [0, Math.floor(height / 2)], [width - 1, Math.floor(height / 2)]
                        ];
                        let bgR = 0, bgG = 0, bgB = 0;
                        samplePoints.forEach(([x, y]) => {
                            const idx = (y * width + x) * 4;
                            bgR += data[idx];
                            bgG += data[idx+1];
                            bgB += data[idx+2];
                        });
                        bgR = Math.round(bgR / samplePoints.length);
                        bgG = Math.round(bgG / samplePoints.length);
                        bgB = Math.round(bgB / samplePoints.length);

                        if (engine === 'light') {
                            // Motor Luz: Elimina todo lo que sea cercano al blanco/claro en todo el lienzo con umbral amplio
                            for (let i = 0; i < data.length; i += 4) {
                                const r = data[i], g = data[i+1], b = data[i+2];
                                const brightness = (r + g + b) / 3;
                                if (brightness > 210 && Math.abs(r - g) < 15 && Math.abs(g - b) < 15) {
                                    data[i+3] = 0; // Transparente total
                                } else if (brightness > 190 && Math.abs(r - g) < 20) {
                                    // Suavizado perimetral (feathering)
                                    const alphaFactor = (210 - brightness) / 20;
                                    data[i+3] = Math.round(data[i+3] * Math.max(0, Math.min(1, alphaFactor)));
                                }
                            }
                        } else if (engine === 'dark') {
                            // Motor Oscuro: Elimina todo lo que sea cercano al negro o gris oscuro en todo el lienzo
                            for (let i = 0; i < data.length; i += 4) {
                                const r = data[i], g = data[i+1], b = data[i+2];
                                const brightness = (r + g + b) / 3;
                                if (brightness < 35 && Math.abs(r - g) < 12 && Math.abs(g - b) < 12) {
                                    data[i+3] = 0;
                                } else if (brightness < 55 && Math.abs(r - g) < 15) {
                                    const alphaFactor = (brightness - 35) / 20;
                                    data[i+3] = Math.round(data[i+3] * Math.max(0, Math.min(1, alphaFactor)));
                                }
                            }
                        } else if (engine === 'hsv-chroma') {
                            // 🎨 Filtro Avanzado HSV (Protege cabello, sombras y tonos con color real)
                            for (let i = 0; i < data.length; i += 4) {
                                let r = data[i] / 255, g = data[i+1] / 255, b = data[i+2] / 255;
                                let max = Math.max(r, g, b), min = Math.min(r, g, b);
                                let d = max - min;
                                let s = max === 0 ? 0 : d / max;
                                let v = max;

                                // Si es blanco puro/gris claro (saturación baja y valor alto) o negro puro (valor muy bajo)
                                if ((s < 0.08 && v > 0.88) || (v < 0.06)) {
                                    data[i+3] = 0; // Transparente
                                }
                            }
                        } else if (engine === 'dual-threshold') {
                            // ✂️ Doble Umbral con Suavizado (Corte profesional anti-bordes feos)
                            const samplePoints = [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]];
                            let bgR = 0, bgG = 0, bgB = 0;
                            samplePoints.forEach(([x, y]) => {
                                const idx = (y * width + x) * 4;
                                bgR += data[idx]; bgG += data[idx+1]; bgB += data[idx+2];
                            });
                            bgR = Math.round(bgR / samplePoints.length);
                            bgG = Math.round(bgG / samplePoints.length);
                            bgB = Math.round(bgB / samplePoints.length);

                            const innerTolerance = 25; // Corte duro
                            const outerTolerance = 55; // Zona de transición suave (feathering)

                            for (let i = 0; i < data.length; i += 4) {
                                const r = data[i], g = data[i+1], b = data[i+2];
                                const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);

                                if (diff <= innerTolerance * 3) {
                                    data[i+3] = 0; // Borrado total
                                } else if (diff <= outerTolerance * 3) {
                                    // Zona de transición semitransparente para evitar dientes de sierra
                                    const alphaFactor = (diff - innerTolerance * 3) / ((outerTolerance - innerTolerance) * 3);
                                    data[i+3] = Math.round(data[i+3] * alphaFactor);
                                }
                            }
                        } else if (engine === 'chroma-white') {
                            // Chroma Key Blanco Puro (sin tocar sombras interiores ni grises)
                            for (let i = 0; i < data.length; i += 4) {
                                if (data[i] > 245 && data[i+1] > 245 && data[i+2] > 245) {
                                    data[i+3] = 0;
                                }
                            }
                        } else if (engine === 'chroma-black') {
                            // Chroma Key Negro Puro (sin tocar cabello u oscuros interiores que tengan matiz)
                            for (let i = 0; i < data.length; i += 4) {
                                if (data[i] < 10 && data[i+1] < 10 && data[i+2] < 10) {
                                    data[i+3] = 0;
                                }
                            }
                        } else if (engine === 'smart-lum') {
                            // Filtro de Luminancia Inteligente (Pasa luz: convierte en semitransparente/trasparente los blancos y brillos pero preserva texturas)
                            for (let i = 0; i < data.length; i += 4) {
                                const r = data[i], g = data[i+1], b = data[i+2];
                                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                                if (lum > 220) {
                                    data[i+3] = Math.round(data[i+3] * (255 - lum) / 35);
                                }
                            }
                        } else {
                            // Motor Flood (Inundación) o Perimeter (Perimetral)
                            const isLightBg = (bgR + bgG + bgB) / 3 > 200;
                            const tolerance = engine === 'perimeter' ? 30 : (isLightBg ? 45 : 35);
                            const featherRange = 18;

                            const visited = new Uint8Array(width * height);
                            const queue = [];

                            for (let x = 0; x < width; x++) {
                                queue.push([x, 0]); queue.push([x, height - 1]);
                            }
                            for (let y = 0; y < height; y++) {
                                queue.push([0, y]); queue.push([width - 1, y]);
                            }

                            while (queue.length > 0) {
                                const [x, y] = queue.pop();
                                if (x < 0 || x >= width || y < 0 || y >= height) continue;
                                const idx = y * width + x;
                                if (visited[idx]) continue;
                                visited[idx] = 1;

                                const pIdx = idx * 4;
                                const r = data[pIdx], g = data[pIdx+1], b = data[pIdx+2];

                                const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
                                const thresholdDist = tolerance * 3;

                                if (diff <= thresholdDist) {
                                    data[pIdx+3] = 0;
                                    queue.push([x + 1, y]);
                                    queue.push([x - 1, y]);
                                    queue.push([x, y + 1]);
                                    queue.push([x, y - 1]);
                                } else if (diff <= thresholdDist + featherRange * 3) {
                                    const alphaFactor = (diff - thresholdDist) / (featherRange * 3);
                                    data[pIdx+3] = Math.round(data[pIdx+3] * alphaFactor);
                                }
                            }

                            // Si NO es perimetral estricto ('flood'), limpiamos también los huecos interiores cerrados (como el centro de una 'O' o 'A')
                            if (engine === 'flood') {
                                const interiorVisited = new Uint8Array(width * height);
                                for (let y = 1; y < height - 1; y++) {
                                    for (let x = 1; x < width - 1; x++) {
                                        const idx = y * width + x;
                                        if (data[idx * 4 + 3] > 0 && !interiorVisited[idx]) {
                                            let localQueue = [[x, y]];
                                            let pocketPixels = [];
                                            let touchesBorder = false;
                                            let head = 0;

                                            while (head < localQueue.length && pocketPixels.length < 500) {
                                                const [cx, cy] = localQueue[head++];
                                                const cIdx = cy * width + cx;
                                                if (cx <= 0 || cx >= width - 1 || cy <= 0 || cy >= height - 1) {
                                                    touchesBorder = true;
                                                }
                                                if (interiorVisited[cIdx]) continue;
                                                interiorVisited[cIdx] = 1;

                                                const alpha = data[cIdx * 4 + 3];
                                                if (alpha === 0) {
                                                    pocketPixels.push([cx, cy]);
                                                    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
                                                        localQueue.push([cx + dx, cy + dy]);
                                                    });
                                                }
                                            }

                                            if (!touchesBorder && pocketPixels.length > 0 && pocketPixels.length < 450) {
                                                pocketPixels.forEach(([px, py]) => {
                                                    data[(py * width + px) * 4 + 3] = 0;
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        ctx.putImageData(imgData, 0, 0);
                        canvas.toBlob(blob => {
                            if (blob) resolve(blob);
                            else reject(new Error('Error al procesar la imagen.'));
                        }, 'image/png');
                    };
                    img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
                    img.src = URL.createObjectURL(file);
                });

                removeBgBtn.textContent = '✅ ¡Fondo Borrado con Éxito!';
                statusDiv.textContent = `¡Fondo eliminado correctamente con el motor [${engine.toUpperCase()}]!`;

                const transparentUrl = URL.createObjectURL(imageBlob);
                if (previewImg) {
                    previewImg.src = transparentUrl;
                }

                const newFile = new File([imageBlob], file.name.replace(/\.[^/.]+$/, '') + `-${engine}-processed.png`, { type: 'image/png' });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(newFile);
                fileInput.files = dataTransfer.files;

                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo';

            } catch (err) {
                console.error('Error in background removal:', err);
                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo';
                statusDiv.style.color = '#ff4444';
                statusDiv.textContent = `Error: ${err.message || 'Inténtalo de nuevo'}`;
            }
        });

        // Auto-Centrar (Smart Crop / Center Content)
        smartCropBtn.addEventListener('click', async () => {
            if (!fileInput.files || !fileInput.files[0]) return;
            const file = fileInput.files[0];

            try {
                smartCropBtn.disabled = true;
                smartCropBtn.textContent = '✂️ Centrando...';
                statusDiv.style.display = 'block';
                statusDiv.style.color = '#38bdf8';
                statusDiv.textContent = 'Calculando bounding box del contenido para centrar...';

                const processedBlob = await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0);

                        const width = canvas.width;
                        const height = canvas.height;
                        const imgData = ctx.getImageData(0, 0, width, height);
                        const data = imgData.data;

                        let minX = width, minY = height, maxX = 0, maxY = 0;
                        let found = false;

                        for (let y = 0; y < height; y++) {
                            for (let x = 0; x < width; x++) {
                                const alpha = data[(y * width + x) * 4 + 3];
                                if (alpha > 10) { // Non-transparent pixel
                                    if (x < minX) minX = x;
                                    if (x > maxX) maxX = x;
                                    if (y < minY) minY = y;
                                    if (y > maxY) maxY = y;
                                    found = true;
                                }
                            }
                        }

                        if (!found) {
                            canvas.toBlob(blob => resolve(blob), 'image/png');
                            return;
                        }

                        const contentWidth = maxX - minX + 1;
                        const contentHeight = maxY - minY + 1;

                        const outCanvas = document.createElement('canvas');
                        const maxDim = Math.max(width, height);
                        outCanvas.width = maxDim;
                        outCanvas.height = maxDim;
                        const outCtx = outCanvas.getContext('2d');

                        outCtx.clearRect(0, 0, maxDim, maxDim);

                        const destX = (maxDim - contentWidth) / 2;
                        const destY = (maxDim - contentHeight) / 2;

                        outCtx.drawImage(
                            canvas,
                            minX, minY, contentWidth, contentHeight,
                            destX, destY, contentWidth, contentHeight
                        );

                        outCanvas.toBlob(blob => {
                            if (blob) resolve(blob);
                            else reject(new Error('Error al generar la imagen centrada.'));
                        }, 'image/png');
                    };
                    img.onerror = () => reject(new Error('No se pudo cargar la imagen para centrar.'));
                    img.src = URL.createObjectURL(file);
                });

                smartCropBtn.textContent = '✅ ¡Auto-Centrado!';
                statusDiv.textContent = '¡Imagen auto-centrada correctamente en el lienzo!';

                const centeredUrl = URL.createObjectURL(processedBlob);
                if (previewImg) {
                    previewImg.src = centeredUrl;
                }

                const newFile = new File([processedBlob], file.name.replace(/\.[^/.]+$/, '') + '-centered.png', { type: 'image/png' });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(newFile);
                fileInput.files = dataTransfer.files;
                smartCropBtn.disabled = false;

            } catch (err) {
                console.error('Error auto-centering:', err);
                smartCropBtn.disabled = false;
                smartCropBtn.textContent = '✂️ Auto-Centrar';
                statusDiv.style.color = '#ff4444';
                statusDiv.textContent = 'Error al centrar: ' + (err.message || 'Inténtalo de nuevo');
            }
        });

    let historyStack = [];

    function pushHistory(fileObj) {
        if (!fileObj) return;
        historyStack.push(fileObj);
        if (historyStack.length > 10) historyStack.shift(); // Máximo 10 pasos atrás
        const undoBtn = document.getElementById('undo-bg-btn');
        if (undoBtn) undoBtn.style.display = 'block';
    }

    if (fileInput && removeBgBtn && smartCropBtn && invertBgBtn) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                originalFile = e.target.files[0];
                historyStack = []; // Reiniciar historial
                const undoBtn = document.getElementById('undo-bg-btn');
                if (undoBtn) undoBtn.style.display = 'none';

                const objectUrl = URL.createObjectURL(originalFile);
                if (previewImg && previewContainer) {
                    previewImg.src = objectUrl;
                    previewContainer.style.display = 'flex';
                }
                removeBgBtn.style.display = 'block';
                smartCropBtn.style.display = 'block';
                const invertBtn = document.getElementById('invert-bg-btn');
                if (invertBtn) invertBtn.style.display = 'block';
                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo';
                if (statusDiv) {
                    statusDiv.style.display = 'block';
                    statusDiv.textContent = 'Imagen lista. Usa las herramientas.';
                    statusDiv.style.color = 'var(--text-muted)';
                }
            } else {
                removeBgBtn.style.display = 'none';
                smartCropBtn.style.display = 'none';
                invertBgBtn.style.display = 'none';
                const undoBtn = document.getElementById('undo-bg-btn');
                if (undoBtn) undoBtn.style.display = 'none';
                if (previewContainer) previewContainer.style.display = 'none';
                if (statusDiv) statusDiv.style.display = 'none';
            }
        });

        // Botón Deshacer (Paso atrás)
        const undoBtn = document.getElementById('undo-bg-btn');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                if (historyStack.length === 0) return;
                const prevFile = historyStack.pop();
                if (historyStack.length === 0) {
                    undoBtn.style.display = 'none';
                }

                const objectUrl = URL.createObjectURL(prevFile);
                if (previewImg) previewImg.src = objectUrl;
                const dt = new DataTransfer();
                dt.items.add(prevFile);
                fileInput.files = dt.files;
                statusDiv.style.color = '#38bdf8';
                statusDiv.textContent = '↩️ Se ha deshecho el último cambio.';
            });
        }

        removeBgBtn.addEventListener('click', async () => {
            if (!fileInput.files || !fileInput.files[0]) return;
            const currentFile = fileInput.files[0];
            const engineSelect = document.getElementById('bg-engine-select');
            const engine = engineSelect ? engineSelect.value : 'flood';

            try {
                removeBgBtn.disabled = true;
                statusDiv.style.display = 'block';
                statusDiv.style.color = '#4ade80';
                statusDiv.textContent = `Procesando con [${engine.toUpperCase()}]...`;

                const imageBlob = await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0);

                        const width = canvas.width;
                        const height = canvas.height;
                        const imgData = ctx.getImageData(0, 0, width, height);
                        const data = imgData.data;

                        if (engine === 'flood') {
                            const tolerance = 40;
                            const visited = new Uint8Array(width * height);
                            const queue = [];
                            const r0 = data[0], g0 = data[1], b0 = data[2];

                            for (let x = 0; x < width; x++) { queue.push([x, 0]); queue.push([x, height - 1]); }
                            for (let y = 0; y < height; y++) { queue.push([0, y]); queue.push([width - 1, y]); }

                            while (queue.length > 0) {
                                const [x, y] = queue.pop();
                                if (x < 0 || x >= width || y < 0 || y >= height) continue;
                                const idx = y * width + x;
                                if (visited[idx]) continue;
                                visited[idx] = 1;

                                const pIdx = idx * 4;
                                const r = data[pIdx], g = data[pIdx+1], b = data[pIdx+2];
                                const diff = Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0);

                                if (diff <= tolerance * 3) {
                                    data[pIdx + 3] = 0;
                                    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
                                }
                            }
                        }
                        else if (engine === 'dual-threshold') {
                            const samplePoints = [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]];
                            let bgR = 0, bgG = 0, bgB = 0;
                            samplePoints.forEach(([x, y]) => {
                                const idx = (y * width + x) * 4;
                                bgR += data[idx]; bgG += data[idx+1]; bgB += data[idx+2];
                            });
                            bgR = Math.round(bgR / samplePoints.length);
                            bgG = Math.round(bgG / samplePoints.length);
                            bgB = Math.round(bgB / samplePoints.length);

                            const innerTolerance = 25;
                            const outerTolerance = 55;

                            for (let i = 0; i < data.length; i += 4) {
                                const r = data[i], g = data[i+1], b = data[i+2];
                                const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);

                                if (diff <= innerTolerance * 3) {
                                    data[i+3] = 0;
                                } else if (diff <= outerTolerance * 3) {
                                    const alphaFactor = (diff - innerTolerance * 3) / ((outerTolerance - innerTolerance) * 3);
                                    data[i+3] = Math.round(data[i+3] * alphaFactor);
                                }
                            }
                        }
                        else if (engine === 'chroma-white') {
                            for (let i = 0; i < data.length; i += 4) {
                                if (data[i] > 245 && data[i+1] > 245 && data[i+2] > 245) {
                                    data[i + 3] = 0;
                                }
                            }
                        }
                        else if (engine === 'chroma-black') {
                            for (let i = 0; i < data.length; i += 4) {
                                if (data[i] < 10 && data[i+1] < 10 && data[i+2] < 10) {
                                    data[i + 3] = 0;
                                }
                            }
                        }

                        ctx.putImageData(imgData, 0, 0);
                        canvas.toBlob(blob => {
                            if (blob) resolve(blob);
                            else reject(new Error('Error al procesar.'));
                        }, 'image/png');
                    };
                    img.onerror = () => reject(new Error('Error al cargar imagen.'));
                    img.src = URL.createObjectURL(currentFile);
                });

                // Guardar estado actual en el historial antes de aplicar el cambio
                pushHistory(currentFile);

                removeBgBtn.textContent = '✅ ¡Fondo Borrado!';
                statusDiv.textContent = `¡Método [${engine.toUpperCase()}] aplicado con éxito!`;

                const transparentUrl = URL.createObjectURL(imageBlob);
                if (previewImg) previewImg.src = transparentUrl;

                const newFile = new File([imageBlob], currentFile.name.replace(/\.[^/.]+$/, '') + `-${engine}-processed.png`, { type: 'image/png' });
                const dt = new DataTransfer();
                dt.items.add(newFile);
                fileInput.files = dt.files;

                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo';

            } catch (err) {
                console.error('Error:', err);
                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo';
                statusDiv.style.color = '#ff4444';
                statusDiv.textContent = `Error: ${err.message}`;
            }
        });

        // Varita Mágica, Varita Restauradora o Cuentagotas en la imagen de previsualización
        if (previewImg) {
            previewImg.addEventListener('click', async (e) => {
                const engineSelect = document.getElementById('bg-engine-select');
                const engine = engineSelect ? engineSelect.value : 'flood';
                if (engine !== 'magic-wand' && engine !== 'magic-restore' && engine !== 'color-picker') return;
                if (!fileInput.files || !fileInput.files[0]) return;

                const currentFile = fileInput.files[0];
                const rect = previewImg.getBoundingClientRect();

                const clickX = e.clientX - rect.left;
                const clickY = e.clientY - rect.top;

                const scaleX = previewImg.naturalWidth / previewImg.clientWidth;
                const scaleY = previewImg.naturalHeight / previewImg.clientHeight;

                const realX = Math.floor(clickX * scaleX);
                const realY = Math.floor(clickY * scaleY);

                const inspectorBox = document.getElementById('color-inspector-box');
                const colorSwatch = document.getElementById('color-swatch');
                const colorInfoText = document.getElementById('color-info-text');

                try {
                    const resultData = await new Promise((resolve, reject) => {
                        const img = new Image();
                        img.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width;
                            canvas.height = img.height;
                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0);

                            // Necesitamos también la imagen original para la varita restauradora
                            const origImg = new Image();
                            origImg.onload = () => {
                                const origCanvas = document.createElement('canvas');
                                origCanvas.width = origImg.width;
                                origCanvas.height = origImg.height;
                                const origCtx = origCanvas.getContext('2d');
                                origCtx.drawImage(origImg, 0, 0);
                                const origData = origCtx.getImageData(0, 0, origCanvas.width, origCanvas.height).data;

                                const width = canvas.width;
                                const height = canvas.height;
                                const imgData = ctx.getImageData(0, 0, width, height);
                                const data = imgData.data;

                                if (realX < 0 || realX >= width || realY < 0 || realY >= height) {
                                    reject(new Error('Clic fuera de los límites.'));
                                    return;
                                }

                                const targetIdx = (realY * width + realX) * 4;
                                const r = data[targetIdx];
                                const g = data[targetIdx + 1];
                                const b = data[targetIdx + 2];
                                const a = data[targetIdx + 3];

                                if (engine === 'color-picker') {
                                    resolve({ type: 'color', r, g, b, a });
                                    return;
                                }

                                statusDiv.style.display = 'block';
                                statusDiv.style.color = '#38bdf8';
                                statusDiv.textContent = engine === 'magic-restore'
                                    ? `🪄+ Varita restauradora en (${realX}, ${realY}). Devolviendo color...`
                                    : `🪄 Varita mágica en (${realX}, ${realY}). Borrando zona...`;

                                const tolerance = 45;
                                const visited = new Uint8Array(width * height);
                                const queue = [[realX, realY]];

                                while (queue.length > 0) {
                                    const [x, y] = queue.pop();
                                    if (x < 0 || x >= width || y < 0 || y >= height) continue;
                                    const idx = y * width + x;
                                    if (visited[idx]) continue;
                                    visited[idx] = 1;

                                    const pIdx = idx * 4;
                                    const pxR = data[pIdx], pxG = data[pIdx+1], pxB = data[pIdx+2], pxA = data[pIdx+3];

                                    if (engine === 'magic-wand') {
                                        if (pxA === 0) continue;
                                        const diff = Math.abs(pxR - r) + Math.abs(pxG - g) + Math.abs(pxB - b);
                                        if (diff <= tolerance * 3) {
                                            data[pIdx + 3] = 0; // Borrar
                                            queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
                                        }
                                    } else if (engine === 'magic-restore') {
                                        // Devolver color desde la imagen original
                                        const origR = origData[pIdx], origG = origData[pIdx+1], origB = origData[pIdx+2];
                                        const diff = Math.abs(pxR - r) + Math.abs(pxG - g) + Math.abs(pxB - b);
                                        // Restauramos si estaba transparente o cerca del color seleccionado
                                        if (pxA < 100 || diff <= tolerance * 3) {
                                            data[pIdx] = origR;
                                            data[pIdx + 1] = origG;
                                            data[pIdx + 2] = origB;
                                            data[pIdx + 3] = 255; // Opaco total
                                            queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
                                        }
                                    }
                                }

                                ctx.putImageData(imgData, 0, 0);
                                canvas.toBlob(blob => {
                                    if (blob) resolve({ type: engine, blob });
                                    else reject(new Error('Error al procesar.'));
                                }, 'image/png');
                            };
                            origImg.src = URL.createObjectURL(originalFile);
                        };
                        img.onerror = () => reject(new Error('Error al cargar imagen.'));
                        img.src = URL.createObjectURL(currentFile);
                    });

                    if (resultData.type === 'color') {
                        const { r, g, b, a } = resultData;
                        const hex = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
                        if (inspectorBox && colorSwatch && colorInfoText) {
                            inspectorBox.style.display = 'flex';
                            colorSwatch.style.backgroundColor = hex;
                            colorInfoText.textContent = `Color seleccionado: RGB(${r}, ${g}, ${b}) | HEX: ${hex} | Alfa: ${a}`;
                        }
                    } else {
                        // Guardar en historial antes de aplicar el cambio de varita
                        pushHistory(currentFile);

                        const newUrl = URL.createObjectURL(resultData.blob);
                        previewImg.src = newUrl;

                        const suffix = resultData.type === 'magic-restore' ? '-restored.png' : '-wand.png';
                        const newFile = new File([resultData.blob], currentFile.name.replace(/\.[^/.]+$/, '') + suffix, { type: 'image/png' });
                        const dt = new DataTransfer();
                        dt.items.add(newFile);
                        fileInput.files = dt.files;

                        statusDiv.style.color = '#4ade80';
                        statusDiv.textContent = resultData.type === 'magic-restore'
                            ? '✅ ¡Color devuelto con éxito!'
                            : '✅ ¡Área borrada con varita mágica!';
                    }

                } catch (err) {
                    console.error('Picker/Wand/Restore error:', err);
                    statusDiv.style.color = '#ff4444';
                    statusDiv.textContent = `Error: ${err.message}`;
                }
            });
        }
        invertBgBtn.addEventListener('click', () => {
            if (!originalFile) return;
            const objectUrl = URL.createObjectURL(originalFile);
            if (previewImg) {
                previewImg.src = objectUrl;
            }
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(originalFile);
            fileInput.files = dataTransfer.files;
            statusDiv.style.color = 'var(--text-muted)';
            statusDiv.textContent = 'Se ha restaurado la imagen original.';
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('design-name').value.trim();
        const category = document.getElementById('design-category').value;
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
                if (removeBgBtn) removeBgBtn.style.display = 'none';
                if (statusDiv) statusDiv.style.display = 'none';
                if (previewContainer) previewContainer.style.display = 'none';
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else if (imageUrlInput) {
            await saveAndFinishDesign(name, category, imageUrlInput, description, form);
            if (previewContainer) previewContainer.style.display = 'none';
        } else {
            alert('Por favor selecciona una imagen de tu computadora o ingresa una URL.');
        }
    });
}

}

async function saveAndFinishDesign(name, category, image, description, form) {
    const newDesign = {
        id: formEditDesignId || 'des-' + Date.now().toString().slice(-4),
        name: name.toUpperCase(),
        category: category.toUpperCase(),
        image,
        description: description.toUpperCase()
    };

    const savedDesigns = await saveDesign(newDesign);
    if (!savedDesigns) return;
    await renderAdminDesigns();
    form.reset();
    formEditDesignId = null;
    const submitButton = document.querySelector('#add-design-form button[type="submit"]');
    submitButton.textContent = 'Publicar Diseño en Galería';
    submitButton.dataset.editing = 'false';
    await renderCategoryDropdowns();
    alert('¡DISEÑO SUBIDO EXITOSAMENTE!');
}

window.removeAdminDesign = async function(id) {
    if (!confirm('¿Estás seguro de eliminar este diseño de la galería?')) return;

    try {
        const remainingDesigns = await deleteDesign(id);
        if (!remainingDesigns) {
            alert('No se pudo eliminar el diseño. Revisa la sincronización con GitHub.');
            return;
        }
        await renderAdminDesigns();
        alert('Diseño eliminado correctamente.');
    } catch (error) {
        console.error('Error eliminando diseño:', error);
        alert('Error al eliminar el diseño: ' + error.message);
    }
};

window.editAdminDesign = async function(id) {
    const designs = await getDesigns();
    const design = designs.find(item => item.id === id);
    if (!design) {
        alert('No se encontró el diseño.');
        return;
    }

    document.getElementById('design-name').value = design.name || '';
    document.getElementById('design-desc').value = design.description || '';
    const categorySelect = document.getElementById('design-category');
    if (categorySelect) categorySelect.value = design.category || categorySelect.value;
    document.getElementById('design-image').value = '';
    const fileInput = document.getElementById('design-file-input');
    fileInput.value = '';

    const canvas = document.getElementById('design-editor-canvas');
    const previewContainer = document.getElementById('design-preview-container');
    const image = new Image();
    image.onload = () => {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
        previewContainer.style.display = 'flex';
    };
    image.src = design.image;
    formEditDesignId = id;

    const submitButton = document.querySelector('#add-design-form button[type="submit"]');
    submitButton.textContent = 'Guardar cambios';
    submitButton.dataset.editing = 'true';
    document.getElementById('add-design-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
};
