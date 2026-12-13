import { getProducts, getDesigns } from './store.js';

let cart = JSON.parse(localStorage.getItem('s7_cart_v1')) || [];
let loadedGLBModel = null;
let glbMaterials = [];
let threeCanvasTexture = null;

document.addEventListener('DOMContentLoaded', () => {
    initLenisAndGSAP();
    renderCategorizedDesigns();
    renderProducts();
    init3DStudioGLB();
});

// Initialize Lenis Smooth Scroll & GSAP ScrollTrigger
function initLenisAndGSAP() {
    if (typeof Lenis !== 'undefined' && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
            lerp: 0.08,
            smoothWheel: true,
        });

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        // Hero Parallax Zoom & Fade
        gsap.to('#hero-bg', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true
            },
            scale: 1.25,
            opacity: 0.2,
            y: 100
        });

        // Stagger reveal for section titles
        gsap.utils.toArray('.section-title').forEach(title => {
            gsap.from(title, {
                scrollTrigger: {
                    trigger: title,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 50,
                opacity: 0,
                duration: 1,
                ease: 'power3.out'
            });
        });
    }
}

function renderCategorizedDesigns() {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    let designs = getDesigns();

    // Group designs by category
    const categoriesMap = {};
    designs.forEach(d => {
        const cat = d.category || 'General';
        if (!categoriesMap[cat]) categoriesMap[cat] = [];
        categoriesMap[cat].push(d);
    });

    const categories = Object.keys(categoriesMap);

    if (categories.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 40px;">No hay diseños disponibles en este momento.</p>`;
        return;
    }

    container.innerHTML = categories.map((cat, catIndex) => {
        const catDesigns = categoriesMap[cat];
        const limitedDesigns = catDesigns.slice(0, 20);
        const extraDesigns = catDesigns.slice(20);
        const hasMore = extraDesigns.length > 0;

        return `
            <div class="category-block">
                <div class="category-header-row">
                    <h3 class="category-title" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">${cat} (${catDesigns.length})</h3>
                    ${hasMore ? `<button class="see-more-link" onclick="window.toggleSeeMore('${cat}', ${catIndex})" id="see-more-btn-${catIndex}">Ver más de esta categoría (${extraDesigns.length} más)</button>` : ''}
                </div>
                <div class="category-scroll-wrapper">
                    <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollCategoryRow('${catIndex}', -1)">&#10094;</button>
                    <div class="category-horizontal-scroll" id="scroll-row-${catIndex}">
                        ${limitedDesigns.map((d, index) => `
                            <div class="design-card" data-id="${d.id}" style="opacity: 1;" id="design-${catIndex}-${index}">
                                <div class="product-img-wrapper">
                                    <span class="product-badge">${d.category}</span>
                                    <img src="${d.image}" alt="${d.name}" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                </div>
                                <div class="product-info">
                                    <div>
                                        <h3 class="product-name">${d.name}</h3>
                                        <p class="product-desc">${d.description}</p>
                                    </div>
                                    <div>
                                        <div class="product-footer" style="flex-wrap: wrap; gap: 12px;">
                                            <span class="product-price" style="font-size: 0.8rem; letter-spacing: 0.15em; color: var(--text-muted); font-family: var(--font-sans);">SOLICITAR VÍA:</span>
                                            <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                                                <a href="https://wa.me/573222907384?text=${encodeURIComponent('Hola 7SIETEDOBLE7, quiero solicitar información de este diseño: ' + d.name)}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 10px 14px; flex: 1; text-align: center;" title="Solicitar por WhatsApp">WhatsApp</a>
                                                <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 10px 14px; flex: 1; text-align: center;" title="Solicitar por Instagram">Instagram</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollCategoryRow('${catIndex}', 1)">&#10095;</button>
                </div>
                ${hasMore ? `
                    <div id="extra-row-${catIndex}" style="display: none; margin-top: 24px;">
                        <h4 style="font-size: 0.9rem; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 16px; text-transform: uppercase;">// Diseños adicionales (${extraDesigns.length})</h4>
                        <div class="product-grid">
                            ${extraDesigns.map((d, index) => `
                                <div class="design-card" data-id="${d.id}" style="opacity: 1;">
                                    <div class="product-img-wrapper">
                                        <span class="product-badge">${d.category}</span>
                                        <img src="${d.image}" alt="${d.name}" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                    </div>
                                    <div class="product-info">
                                        <div>
                                            <h3 class="product-name">${d.name}</h3>
                                            <p class="product-desc">${d.description}</p>
                                        </div>
                                        <div>
                                            <div class="product-footer">
                                                <span class="product-price" style="font-size: 0.8rem; letter-spacing: 0.15em; color: var(--text-muted); font-family: var(--font-sans);">SOLICITAR VÍA:</span>
                                                <div style="display: flex; gap: 8px;">
                                                    <a href="https://wa.me/573222907384?text=${encodeURIComponent('Hola 7SIETEDOBLE7, quiero solicitar información de este diseño: ' + d.name)}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 10px 14px;" title="Solicitar por WhatsApp">WhatsApp</a>
                                                    <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 10px 14px;" title="Solicitar por Instagram">Instagram</a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

window.scrollCategoryRow = function(catIndex, direction) {
    const row = document.getElementById(`scroll-row-${catIndex}`);
    if (row) {
        const scrollAmount = 340 * 2; // scroll 2 cards width
        row.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }
};

window.toggleSeeMore = function(categoryName, catIndex) {
    const extraRow = document.getElementById(`extra-row-${catIndex}`);
    const btn = document.getElementById(`see-more-btn-${catIndex}`);
    if (extraRow) {
        if (extraRow.style.display === 'none' || !extraRow.style.display) {
            extraRow.style.display = 'block';
            if (btn) btn.textContent = 'Ocultar adicionales';
            extraRow.scrollIntoView({ behavior: 'smooth' });
        } else {
            extraRow.style.display = 'none';
            if (btn) btn.textContent = `Ver más de esta categoría`;
        }
    }
};

window.addDesignToShirt = function(designName) {
    const textInput = document.getElementById('custom-text-input');
    if (textInput) {
        textInput.value = designName.slice(0, 12);
        textInput.dispatchEvent(new Event('input'));
    }
    const customizerSection = document.getElementById('customizer');
    if (customizerSection) {
        customizerSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Three.js GLB 3D Studio Loader with Manual Orbit & Precise Text Stamping
function init3DStudioGLB() {
    const container = document.getElementById('canvas-3d-container');
    const loadingEl = document.getElementById('loading-3d');
    if (!container || typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 3.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xddddff, 1.0);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
    rimLight.position.set(0, -3, -5);
    scene.add(rimLight);

    // Dynamic Canvas Texture for Centered Text Stamping
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 1024;
    textCanvas.height = 1024;
    const ctx = textCanvas.getContext('2d');

    function updateTexture(text) {
        ctx.fillStyle = '#0d0d0d';
        ctx.fillRect(0, 0, 1024, 1024);

        ctx.save();
        ctx.translate(512, 420);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 84px "Syne", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text || '7SD7', 0, 0);

        ctx.font = '28px "Inter", sans-serif';
        ctx.fillStyle = '#888888';
        ctx.fillText('// 7SIETEDOBLE7 STUDIO', 0, 110);
        ctx.restore();

        if (threeCanvasTexture) threeCanvasTexture.needsUpdate = true;
    }

    updateTexture('7SD7');
    threeCanvasTexture = new THREE.CanvasTexture(textCanvas);

    // Load the .glb file from root directory
    const glbFileName = '6db7ec134813960aed17ff0ccd5d399f.glb';
    const loader = new THREE.GLTFLoader();

    loader.load(
        glbFileName,
        (gltf) => {
            if (loadingEl) loadingEl.style.display = 'none';
            loadedGLBModel = gltf.scene;

            const box = new THREE.Box3().setFromObject(loadedGLBModel);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 2.2 / maxDim;
            loadedGLBModel.scale.set(scale, scale, scale);

            loadedGLBModel.position.sub(center.multiplyScalar(scale));
            loadedGLBModel.position.y -= 0.1;

            glbMaterials = [];
            loadedGLBModel.traverse((child) => {
                if (child.isMesh) {
                    if (child.material) {
                        child.material.roughness = 0.75;
                        child.material.metalness = 0.05;
                        child.material.map = threeCanvasTexture;
                        child.material.needsUpdate = true;
                        glbMaterials.push(child.material);
                    }
                }
            });

            scene.add(loadedGLBModel);
        },
        (xhr) => {
            if (loadingEl && xhr.total) {
                const percent = Math.round((xhr.loaded / xhr.total) * 100);
                loadingEl.textContent = `Cargando Modelo 3D (${percent}%)...`;
            }
        },
        (error) => {
            console.error('Error loading GLB:', error);
            if (loadingEl) loadingEl.textContent = 'Error al cargar el archivo 3D.';
        }
    );

    // Manual Mouse & Touch Drag Orbit Rotation (No Auto-Spin)
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging || !loadedGLBModel) return;
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        loadedGLBModel.rotation.y += deltaX * 0.008;
        loadedGLBModel.rotation.x += deltaY * 0.008;

        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging || !loadedGLBModel) return;
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;

        loadedGLBModel.rotation.y += deltaX * 0.008;
        loadedGLBModel.rotation.x += deltaY * 0.008;

        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    window.addEventListener('touchend', () => {
        isDragging = false;
    });

    function animate() {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    const textInput = document.getElementById('custom-text-input');
    if (textInput) {
        textInput.addEventListener('input', (e) => {
            updateTexture(e.target.value || '7SD7');
        });
    }

    const colorBtns = document.querySelectorAll('.color-btn');
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const colorHex = btn.getAttribute('data-color');
            glbMaterials.forEach(mat => {
                mat.color.set(colorHex);
            });
        });
    });

    const addCustomBtn = document.getElementById('add-custom-to-cart');
    if (addCustomBtn) {
        addCustomBtn.addEventListener('click', () => {
            const customText = textInput ? textInput.value : '7SD7';
            const size = document.getElementById('custom-size').value;
            const customProduct = {
                id: 'custom-' + Date.now(),
                name: `GLB 3D CUSTOM [${customText}]`,
                price: 135.00,
                category: 'Studio GLB 3D',
                image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
                description: `Camiseta 3D GLB oversized personalizada con texto "${customText}". Talla ${size}.`,
                sizes: [size],
                badge: 'GLB 3D Pro'
            };

            cart.push({ ...customProduct, qty: 1 });
            saveAndNotifyCart();
            alert('¡Tu modelo 3D GLB personalizado ha sido añadido a la bolsa!');
        });
    }
}

let productDisplayCount = 20;

function renderProducts() {
    const grid = document.getElementById('product-grid');
    const loadMoreContainer = document.getElementById('catalog-load-more-container');
    const loadMoreBtn = document.getElementById('load-more-products-btn');
    if (!grid) return;

    const products = getProducts();

    if (products.length === 0) {
        grid.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center; padding: 40px;">No hay modelos disponibles en este momento.</p>`;
        if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        return;
    }

    const visibleProducts = products.slice(0, productDisplayCount);
    const remainingCount = products.length - visibleProducts.length;

    grid.innerHTML = visibleProducts.map((p, index) => `
        <div class="product-card" data-id="${p.id}" style="opacity: 1;" id="prod-card-${index}">
            <div class="product-img-wrapper">
                <span class="product-badge">${p.badge || p.category || 'Oversized'}</span>
                <img src="${p.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'">
            </div>
            <div class="product-info">
                <div>
                    <h3 class="product-name">${p.name}</h3>
                    <p class="product-desc">${p.description}</p>
                </div>
                <div>
                    <div style="margin-bottom: 16px; display: flex; gap: 6px;">
                        ${(p.sizes || ['S', 'M', 'L', 'XL']).map(s => `<span style="font-size:0.7rem; padding: 4px 10px; border: 1px solid var(--border); color: var(--text-muted);">${s}</span>`).join('')}
                    </div>
                    <div class="product-footer" style="flex-wrap: wrap; gap: 12px;">
                        <span class="product-price">$${parseFloat(p.price).toFixed(2)}</span>
                        <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                            <a href="https://wa.me/573222907384?text=${encodeURIComponent('Hola 7SIETEDOBLE7, quiero solicitar información de esta camiseta: ' + p.name)}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 10px 14px; flex: 1; text-align: center;" title="Solicitar por WhatsApp">WhatsApp</a>
                            <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 10px 14px; flex: 1; text-align: center;" title="Solicitar por Instagram">Instagram</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    if (loadMoreContainer && loadMoreBtn) {
        if (remainingCount > 0) {
            loadMoreContainer.style.display = 'block';
            loadMoreBtn.innerHTML = `Ver más camisetas (<span>${remainingCount}</span> restantes)`;
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }
}

window.loadMoreProducts = function() {
    productDisplayCount += 20;
    renderProducts();
};

window.addToCart = function(id) {
    const products = getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveAndNotifyCart();
}

function saveAndNotifyCart() {
    localStorage.setItem('s7_cart_v1', JSON.stringify(cart));
    updateCartUI();
    document.getElementById('cart-drawer').classList.add('open');
}

function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-price');

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (countEl) countEl.textContent = totalCount;

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); text-align: center; margin-top: 40px;">Tu bolsa está vacía.</p>`;
        if (totalEl) totalEl.textContent = '$0.00';
        return;
    }

    let totalPrice = 0;
    container.innerHTML = cart.map(item => {
        totalPrice += item.price * item.qty;
        return `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${parseFloat(item.price).toFixed(2)} x ${item.qty}</div>
                </div>
                <button onclick="window.removeFromCart('${item.id}')" style="background:transparent; border:none; color:var(--text-muted); cursor:pointer; font-size:1.4rem;">&times;</button>
            </div>
        `;
    }).join('');

    if (totalEl) totalEl.textContent = `$${totalPrice.toFixed(2)}`;
}

window.removeFromCart = function(id) {
    cart = cart.filter(item => item.id !== id);
    saveAndNotifyCart();
}

function initCartDrawer() {
    const openBtn = document.getElementById('open-cart');
    const closeBtn = document.getElementById('close-cart');
    const drawer = document.getElementById('cart-drawer');
    const checkoutBtn = document.getElementById('checkout-action');

    if (openBtn && drawer) {
        openBtn.addEventListener('click', () => drawer.classList.add('open'));
    }
    if (closeBtn && drawer) {
        closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    }
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Tu bolsa está vacía.');
                return;
            }
            if (typeof confetti !== 'undefined') {
                confetti({
                    particleCount: 120,
                    spread: 80,
                    origin: { y: 0.6 }
                });
            }
            alert('¡Gracias por tu pedido en 7SIETEDOBLE7! Redirigiendo a pasarela de pago segura...');
            cart = [];
            saveAndNotifyCart();
            drawer.classList.remove('open');
        });
    }
}
