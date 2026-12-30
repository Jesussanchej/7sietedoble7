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

    const fileInput = document.getElementById('design-file-input');
    const removeBgBtn = document.getElementById('remove-bg-btn');
    const smartCropBtn = document.getElementById('smart-crop-btn');
    const invertBgBtn = document.getElementById('invert-bg-btn');
    const statusDiv = document.getElementById('bg-remove-status');
    const previewContainer = document.getElementById('design-preview-container');
    const previewImg = document.getElementById('design-preview-img');

    let originalFile = null;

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

            try {
                removeBgBtn.disabled = true;
                removeBgBtn.textContent = '🤖 Procesando IA Avanzada...';
                statusDiv.style.display = 'block';
                statusDiv.style.color = '#4ade80';
                statusDiv.textContent = 'Optimizando eliminación de fondo con IA y suavizado de contornos...';

                let imageBlob = null;
                const removeFn1 = window.removeBackground || window.imglyRemoveBackground;
                const removeFn2 = window.leanBackgroundRemoval || window.removeBgWasm;

                if (removeFn1) {
                    try {
                        statusDiv.textContent = 'Ejecutando Motor IA #1 (@img.ly ISNet High-Res)...';
                        imageBlob = await removeFn1(file, {
                            model: 'isnet_general_use',
                            publicPath: 'https://cdn.jsdelivr.net/npm/@img.ly/background-removal-data@1.5.7/dist/',
                            progress: (key, current, total) => {
                                const pct = Math.round((current / total) * 100);
                                statusDiv.textContent = `IA #1 [${key}]: ${isNaN(pct) ? 0 : pct}%`;
                            }
                        });
                    } catch (e1) {
                        console.warn('IA #1 falló, intentando motor alternativo...', e1);
                    }
                }

                if (!imageBlob && removeFn2) {
                    try {
                        statusDiv.textContent = 'Ejecutando Motor IA #2 (Lean / Wasm Deep Segmentation)...';
                        imageBlob = await removeFn2(file);
                    } catch (e2) {
                        console.warn('IA #2 falló, usando motor neuronal secundario...', e2);
                    }
                }

                if (!imageBlob && window.removeBackground) {
                    try {
                        statusDiv.textContent = 'Ejecutando Motor IA #3 (Fallback Red Neuronal Profunda)...';
                        imageBlob = await window.removeBackground(file, { model: 'medium' });
                    } catch (e3) {
                        console.warn('IA #3 falló:', e3);
                    }
                } else {
                    statusDiv.textContent = 'Aplicando algoritmo inteligente de borrado con tolerancia adaptativa...';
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

                            const isLightBg = (bgR + bgG + bgB) / 3 > 200;
                            const tolerance = isLightBg ? 45 : 35;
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

                                    if (data[pIdx+3] < 150) {
                                        data[pIdx] = Math.min(255, data[pIdx] + 20);
                                        data[pIdx+1] = Math.min(255, data[pIdx+1] + 20);
                                        data[pIdx+2] = Math.min(255, data[pIdx+2] + 20);
                                    }
                                }
                            }

                            ctx.putImageData(imgData, 0, 0);

                            // 2. TRUE CLOSED POCKET DETECTOR (Only clears regions surrounded on ALL sides by solid opaque design pixels)
                            const processedVisited = new Uint8Array(width * height);
                            for (let y = 5; y < height - 5; y += 2) {
                                for (let x = 5; x < width - 5; x += 2) {
                                    const idx = y * width + x;
                                    if (visited[idx] || processedVisited[idx]) continue;

                                    const pIdx = idx * 4;
                                    // Must be currently transparent or very close to background color
                                    const a = imgData.data[pIdx+3];
                                    const r = imgData.data[pIdx], g = imgData.data[pIdx+1], b = imgData.data[pIdx+2];
                                    const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);

                                    if (a > 30 && diff > tolerance * 2) continue;

                                    // Flood fill this local pocket to check if it touches the outer canvas border
                                    const pocketQueue = [[x, y]];
                                    const pocketPixels = [];
                                    let touchesOuterBorder = false;
                                    const localVisited = new Uint8Array(width * height);
                                    localVisited[idx] = 1;

                                    let head = 0;
                                    while (head < pocketQueue.length) {
                                        const [cx, cy] = pocketQueue[head++];
                                        if (cx <= 2 || cx >= width - 3 || cy <= 2 || cy >= height - 3) {
                                            touchesOuterBorder = true;
                                            break;
                                        }
                                        pocketPixels.push(cy * width + cx);

                                        const neighbors = [[cx+1, cy], [cx-1, cy], [cx, cy+1], [cx, cy-1]];
                                        for (const [nx, ny] of neighbors) {
                                            if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
                                                touchesOuterBorder = true;
                                                break;
                                            }
                                            const nID = ny * width + nx;
                                            if (localVisited[nID]) continue;
                                            localVisited[nID] = 1;

                                            const na = imgData.data[nID*4+3];
                                            const nr = imgData.data[nID*4], ng = imgData.data[nID*4+1], nb = imgData.data[nID*4+2];
                                            const nDiff = Math.abs(nr - bgR) + Math.abs(ng - bgG) + Math.abs(nb - bgB);

                                            // Only spread inside transparent or background-colored enclosed pockets
                                            if (na < 50 || nDiff <= tolerance * 2) {
                                                pocketQueue.push([nx, ny]);
                                            }
                                        }
                                        if (touchesOuterBorder) break;
                                    }

                                    for (const p of pocketPixels) {
                                        processedVisited[p] = 1;
                                    }

                                    // STRICT CHECK: If it does NOT touch the outer border AND is small enough to be a letter hole (like O or A)
                                    if (!touchesOuterBorder && pocketPixels.length > 10 && pocketPixels.length < (width * height * 0.15)) {
                                        for (const p of pocketPixels) {
                                            imgData.data[p * 4 + 3] = 0; // Transparent inner hole ONLY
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
                }

                removeBgBtn.textContent = '✅ ¡Fondo Borrado con IA!';
                statusDiv.textContent = '¡Fondo eliminado con éxito, bordes suavizados y protegidos!';

                const transparentUrl = URL.createObjectURL(imageBlob);
                if (previewImg) {
                    previewImg.src = transparentUrl;
                }

                const newFile = new File([imageBlob], file.name.replace(/\.[^/.]+$/, '') + '-ai-transparent.png', { type: 'image/png' });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(newFile);
                fileInput.files = dataTransfer.files;

                removeBgBtn.disabled = false;

            } catch (err) {
                console.error('Error removing background:', err);
                removeBgBtn.disabled = false;
                removeBgBtn.textContent = '⚡ Quitar Fondo IA';
                statusDiv.style.color = '#ff4444';
                statusDiv.textContent = 'Error al quitar el fondo: ' + (err.message || 'Inténtalo de nuevo');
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

        // Original (Restaurar archivo original)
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
