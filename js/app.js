import { getProducts, getDesigns } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
    initLenisAndGSAP();
    renderCategorizedDesigns();
    renderProducts();
    initStudio2D();
});

function initStudio2D() {
    const modelSelect = document.getElementById('custom-model-select');
    const previewShirtImg = document.getElementById('preview-shirt-img');
    const previewDesignImg = document.getElementById('preview-design-img');
    const sizeSelect = document.getElementById('custom-size');
    const waBtn = document.getElementById('custom-wa-btn');
    const priceDisplay = document.getElementById('studio-price-display');

    let selectedModelName = 'Oversized Negra Premium';
    let selectedDesignTitle = 'Ninguno';
    let currentPrice = 18.00;

    window.setStudioDesign = function(designName, designImage) {
        selectedDesignTitle = designName;
        const previewDesignImg = document.getElementById('preview-design-img');
        const previewPlaceholder = document.getElementById('preview-design-placeholder');
        if (previewDesignImg && designImage) {
            previewDesignImg.src = designImage;
            previewDesignImg.style.display = 'block';
            if (previewPlaceholder) previewPlaceholder.style.display = 'none';
        }
        updateWhatsAppLink();
        const customizerSection = document.getElementById('customizer');
        if (customizerSection) {
            customizerSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    function updateWhatsAppLink() {
        if (!waBtn) return;
        const size = (sizeSelect && sizeSelect.value) || 'L';
        const msg = `Hola 7DOBLESIETE7, quiero solicitar una camiseta personalizada:\n• Camiseta Base: ${selectedModelName}\n• Diseño Estampado: ${selectedDesignTitle}\n• Talla: ${size}\n• Precio Total: $${currentPrice.toFixed(2)}`;
        waBtn.href = `https://wa.me/573222907384?text=${encodeURIComponent(msg)}`;
    }

    function calculatePrice(modelText) {
        if (modelText.toLowerCase().includes('oversized')) {
            currentPrice = 18.00;
        } else {
            currentPrice = 15.00;
        }
        if (priceDisplay) {
            priceDisplay.textContent = `$${currentPrice.toFixed(2)}`;
        }
    }

    if (sizeSelect) {
        sizeSelect.addEventListener('change', updateWhatsAppLink);
    }

    if (modelSelect && previewShirtImg) {
        modelSelect.addEventListener('change', (e) => {
            const selectedOpt = modelSelect.options[modelSelect.selectedIndex];
            selectedModelName = selectedOpt.text;
            previewShirtImg.src = e.target.value;
            calculatePrice(selectedModelName);
            updateWhatsAppLink();
        });
    }

    calculatePrice(selectedModelName);
    updateWhatsAppLink();
}

window.addDesignToShirt = function(designName, designImage) {
    if (typeof window.setStudioDesign === 'function') {
        window.setStudioDesign(designName, designImage);
    }
};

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

function renderCategorizedDesigns(searchQuery = '') {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    let designs = getDesigns();

    const query = searchQuery.toLowerCase().trim();
    if (query) {
        designs = designs.filter(d =>
            (d.name && d.name.toLowerCase().includes(query)) ||
            (d.category && d.category.toLowerCase().includes(query)) ||
            (d.description && d.description.toLowerCase().includes(query))
        );
    }

    // Group designs by category
    const categoriesMap = {};
    designs.forEach(d => {
        const cat = d.category || 'General';
        if (!categoriesMap[cat]) categoriesMap[cat] = [];
        categoriesMap[cat].push(d);
    });

    const categories = Object.keys(categoriesMap);

    if (categories.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 40px;">No se encontraron diseños que coincidan con "${searchQuery}".</p>`;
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
                                                <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${d.name}', '${d.image}')" style="width: 100%; justify-content: center; margin-bottom: 8px; border-color: var(--accent); color: var(--accent);">Ver en Studio 2D</button>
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

window.globalSearch = function(query) {
    const q = query.toLowerCase().trim();

    // Filter product grid
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const name = card.querySelector('.product-name')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('.product-desc')?.textContent.toLowerCase() || '';
        if (!q || name.includes(q) || desc.includes(q)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });

    // Filter categorized designs
    renderCategorizedDesigns(q);
};

window.scrollCategoryRow = function(catIndex, direction) {
    const row = document.getElementById(`scroll-row-${catIndex}`);
    if (row) {
        const scrollAmount = Math.max(row.clientWidth * 0.85, 320);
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

window.addDesignToShirt = function(designName, designImage) {
    if (typeof window.setStudioDesign === 'function') {
        window.setStudioDesign(designName, designImage);
    }
};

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
