import { getProducts, getDesigns, getInstantStore, getDesignIndex, getDesignLot, saveProduct, deleteProduct, saveDesign, deleteDesign } from './store.js';

let loadedDesignPages = [];
let designIndexCache = null;

// Wishlist State & Functions
let wishlist = JSON.parse(localStorage.getItem('7sd7_wishlist') || '[]');

function saveWishlist() {
    localStorage.setItem('7sd7_wishlist', JSON.stringify(wishlist));
    updateWishlistUI();
}

window.toggleWishlist = function(id, name, category, image, description, event) {
    if (event) event.stopPropagation();
    const index = wishlist.findIndex(item => item.id === id);
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push({ id, name, category, image, description });
    }
    saveWishlist();
    // Update button heart state immediately
    const heartBtns = document.querySelectorAll(`[data-wishlist-id="${id}"]`);
    heartBtns.forEach(btn => {
        if (wishlist.some(item => item.id === id)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
};

function updateWishlistUI() {
    const countEls = document.querySelectorAll('#wishlist-count, #wishlist-footer-count, #mobile-wishlist-count');
    countEls.forEach(el => {
        if (el) el.textContent = wishlist.length;
    });

    const container = document.getElementById('wishlist-items-container');
    if (!container) return;

    if (wishlist.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); text-align: center; margin-top: 40px;">No tienes diseños guardados aún. Haz clic en el corazón ❤️ de cualquier diseño para guardarlo.</p>`;
        return;
    }

    container.innerHTML = wishlist.map(item => `
        <div class="cart-item" style="flex-direction: column; align-items: stretch; gap: 12px;">
            <div style="display: flex; gap: 14px; align-items: center;">
                <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 72px; object-fit: cover; border-radius: 8px;">
                <div class="cart-item-details" style="flex-grow: 1;">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${item.category}</div>
                </div>
                <button onclick="window.toggleWishlist('${item.id}', '', '', '', '', event)" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.4rem;" title="Eliminar">&times;</button>
            </div>
            <div style="display: flex; gap: 8px;">
                <button onclick="window.addDesignToShirt('${item.name.replace(/'/g, "\\'")}', '${item.image}'); window.toggleWishlistDrawer();" class="admin-link-btn" style="flex: 1; text-align: center; justify-content: center; padding: 8px; font-size: 0.7rem; border-color: var(--accent); color: var(--accent);">⚡ Probar en Studio 2D</button>
            </div>
        </div>
    `).join('');
}

window.toggleWishlistDrawer = function() {
    const drawer = document.getElementById('wishlist-drawer');
    if (drawer) {
        drawer.classList.toggle('open');
        updateWishlistUI();
    }
};

window.sendWishlistToWhatsApp = function() {
    if (wishlist.length === 0) {
        alert('No tienes diseños en tus favoritos para enviar.');
        return;
    }
    let msg = `Hola 7DOBLESIETE7, quiero consultar por mis diseños favoritos guardados:\n`;
    wishlist.forEach((item, index) => {
        msg += `${index + 1}. ${item.name} (${item.category})\n`;
    });
    const url = `https://wa.me/573124205188?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
};

window.toggleMobileMenu = function() {
    const menu = document.getElementById('mobile-dropdown-menu');
    if (menu) {
        menu.classList.toggle('open');
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    initLenisAndGSAP();
    await renderCategorizedDesigns();
    await renderProducts();
    initDesignCinema();
    initStudio2D();
    updateWishlistUI();
});

function initDesignCinema() {
    const card = document.getElementById('design-cinema-card');
    const image = document.getElementById('design-cinema-image');
    const title = document.getElementById('design-cinema-title');
    const message = document.getElementById('design-cinema-message');
    const progress = document.getElementById('design-cinema-progress');
    if (!card || !image || !title || !message) return;

    const messages = [
        'Cada diseño cuenta una historia. Elige el que represente tu identidad.',
        'Arte urbano, actitud propia y una camiseta hecha para destacar.',
        'Tu próxima combinación favorita puede empezar con este diseño.',
        'Diseños exclusivos. Personalidad sin límites.'
    ];
    let designs = [];
    let shuffledDesigns = [];
    let currentIndex = -1;
    let intervalId = null;
    let progressFrame = null;
    let refreshTimer = null;

    function shuffle(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    async function loadDesigns() {
        const data = await getDesignLot(0);
        const nextDesigns = (data || []).filter(design => design && design.image);
        if (nextDesigns.length === 0) return;
        designs = nextDesigns;
        shuffledDesigns = shuffle(designs);
        currentIndex = -1;
        showRandomDesign();
    }

    loadDesigns();
    intervalId = window.setInterval(showRandomDesign, 6500);
    refreshTimer = window.setInterval(loadDesigns, 5 * 60 * 1000);

    function showRandomDesign() {
        if (designs.length === 0) return;
        currentIndex += 1;
        if (currentIndex >= shuffledDesigns.length) {
            shuffledDesigns = shuffle(designs);
            currentIndex = 0;
        }
        const design = shuffledDesigns[currentIndex];

        image.style.opacity = '0';
        image.style.transform = 'scale(1.08)';
        window.setTimeout(() => {
            image.style.backgroundImage = `url("${design.image}")`;
            title.textContent = design.name || 'DISEÑO DESTACADO';
            message.textContent = messages[Math.floor(Math.random() * messages.length)];
            image.style.opacity = '1';
            image.style.transform = 'scale(1.03)';
        }, 350);

        if (progress) {
            cancelAnimationFrame(progressFrame);
            progress.style.width = '0';
            const start = performance.now();
            const animate = now => {
                const elapsed = now - start;
                progress.style.width = `${Math.min(100, elapsed / 6500 * 100)}%`;
                if (elapsed < 6500) progressFrame = requestAnimationFrame(animate);
            };
            progressFrame = requestAnimationFrame(animate);
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && intervalId) {
            clearInterval(intervalId);
            intervalId = null;
            cancelAnimationFrame(progressFrame);
            clearInterval(refreshTimer);
            refreshTimer = null;
        } else if (!document.hidden && designs.length > 0 && !intervalId) {
            showRandomDesign();
            intervalId = window.setInterval(showRandomDesign, 6500);
            refreshTimer = window.setInterval(loadDesigns, 5 * 60 * 1000);
        }
    });
}

function initStudio2D() {
    // Studio 2D Interactive Customizer Module (Refreshed)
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
        const formattedCop = currentPrice.toLocaleString('es-CO');
        const msg = `Hola 7DOBLESIETE7, quiero solicitar una camiseta personalizada:\n• Camiseta Base: ${selectedModelName}\n• Diseño Estampado: ${selectedDesignTitle}\n• Talla: ${size}\n• Precio: $${formattedCop} COP`;
        waBtn.href = `https://wa.me/573124205188?text=${encodeURIComponent(msg)}`;
    }

    function calculatePrice(modelText) {
        let copVal = 40000;
        let usdVal = '15$';
        if (modelText.toLowerCase().includes('oversized')) {
            copVal = 50000;
            usdVal = '18$';
        }
        currentPrice = copVal;
        if (priceDisplay) {
            const formattedCop = copVal.toLocaleString('es-CO');
            priceDisplay.textContent = `${formattedCop} COP / ${usdVal}`;
            priceDisplay.style.fontSize = '1.25rem';
        }
    }

    if (sizeSelect) {
        sizeSelect.addEventListener('change', updateWhatsAppLink);
    }

    if (modelSelect && previewShirtImg) {
        modelSelect.addEventListener('change', (e) => {
            const selectedOpt = modelSelect.options[modelSelect.selectedIndex];
            selectedModelName = selectedOpt.text;
            const selectedImage = e.target.value;
            previewShirtImg.onerror = () => {
                previewShirtImg.onerror = null;
                previewShirtImg.src = 'camisa-blanca.jpeg';
            };
            previewShirtImg.src = selectedImage;
            calculatePrice(selectedModelName);
            updateWhatsAppLink();
        });
    }

    calculatePrice(selectedModelName);
    updateWhatsAppLink();
}

// Initialize Lenis Smooth Scroll & GSAP ScrollTrigger
function initLenisAndGSAP() {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isMobile || reduceMotion) {
        document.documentElement.classList.remove('lenis', 'lenis-smooth');
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });
        gsap.set('.section-title, .category-title', { clearProps: 'all' });
        gsap.set('#hero-bg', { clearProps: 'all' });
        return;
    }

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

        // Stagger reveal for section titles and category titles
        gsap.utils.toArray('.section-title, .category-title').forEach(title => {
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

export async function renderCategorizedDesigns(searchQuery = '') {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    if (searchQuery) {
        const index = await getDesignIndex();
        const pages = await Promise.all(index.lots.map((_, page) => getDesignLot(page)));
        await renderDesignBatch(pages.flat(), searchQuery);
        return;
    }

    await renderInitialDesignPage();
}

async function loadNextDesignPage() {
    if (!designIndexCache) return;
    const page = loadedDesignPages.length;
    if (page >= designIndexCache.lots.length) return;
    loadedDesignPages.push(await getDesignLot(page));
    await renderDesignBatch(loadedDesignPages.flat(), '');
    const container = document.getElementById('designs-categories-container');
    const loadMore = container?.querySelector('#load-more-designs');
    if (loadMore) loadMore.remove();
    if (loadedDesignPages.length < designIndexCache.lots.length) {
        const nextButton = document.createElement('button');
        nextButton.id = 'load-more-designs';
        nextButton.className = 'see-more-link';
        nextButton.textContent = 'Cargar más diseños';
        nextButton.style.margin = '24px auto';
        nextButton.style.display = 'block';
        nextButton.onclick = loadNextDesignPage;
        container.appendChild(nextButton);
    }
}

async function loadRemainingDesignPages() {
    if (!designIndexCache) return;
    for (let page = 1; page < designIndexCache.lots.length; page += 1) {
        if (page < loadedDesignPages.length) continue;
        loadedDesignPages.push(await getDesignLot(page));
        await renderDesignBatch(loadedDesignPages.flat(), '');
        await new Promise(resolve => requestAnimationFrame(resolve));
        await new Promise(resolve => setTimeout(resolve, 3000));
    }
}

async function startProgressiveDesignLoading() {
    await loadRemainingDesignPages();
    const container = document.getElementById('designs-categories-container');
    const loadMore = container?.querySelector('#load-more-designs');
    if (loadMore) loadMore.remove();
}

async function renderInitialDesignPage() {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    designIndexCache = await getDesignIndex();
    loadedDesignPages = [await getDesignLot(0)];
    await renderDesignBatch(loadedDesignPages.flat(), '');

    const loadMore = document.createElement('button');
    loadMore.id = 'load-more-designs';
    loadMore.className = 'see-more-link';
    loadMore.textContent = 'Cargar más diseños';
    loadMore.style.margin = '24px auto';
    loadMore.style.display = designIndexCache.lots.length > 1 ? 'block' : 'none';
    loadMore.onclick = loadNextDesignPage;
    container.appendChild(loadMore);

    startProgressiveDesignLoading();
}

async function renderDesignBatch(designs, searchQuery) {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    if (container.dataset.initialized === 'true' && !searchQuery) {
        appendNewDesignCards(designs);
        return;
    }

    const pageScroll = window.scrollY;
    const scrollPositions = new Map();
    container.querySelectorAll('.category-horizontal-scroll').forEach(row => {
        scrollPositions.set(row.id, row.scrollLeft);
    });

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
        const limitedDesigns = catDesigns.slice(0, 6);
        const extraDesigns = catDesigns.slice(6);
        const hasMore = extraDesigns.length > 0;

        return `
            <div class="category-block">
                <div class="category-header-row">
                    <h3 class="category-title" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">${cat}</h3>
                    ${hasMore ? `<button class="see-more-link" onclick="window.toggleSeeMore('${cat}', ${catIndex})" id="see-more-btn-${catIndex}">Ver más de esta categoría (${extraDesigns.length} más)</button>` : ''}
                </div>
                <div class="category-scroll-wrapper">
                    <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollCategoryRow('${catIndex}', -1)">&#10094;</button>
                    <div class="category-horizontal-scroll" id="scroll-row-${catIndex}">
                        ${limitedDesigns.map((d, index) => {
                            const isLiked = wishlist.some(item => item.id === d.id);
                            return `
                            <div class="design-card ${index === 0 ? 'coverflow-center' : ''}" data-id="${d.id}" id="design-${catIndex}-${index}">
                                <div class="product-img-wrapper">
                                    <span class="product-badge">${d.category}</span>
                                    <button class="wishlist-heart-btn ${isLiked ? 'active' : ''}" data-wishlist-id="${d.id}" onclick="window.toggleWishlist('${d.id}', '${d.name.replace(/'/g, "\\'")}', '${d.category}', '${d.image}', '${(d.description || '').replace(/'/g, "\\'")}', event)" title="Guardar en Favoritos">
                                        <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                    </button>
                                    <img src="${d.image}" alt="${d.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                </div>
                                <div class="product-info">
                                    <div>
                                        <h3 class="product-name">${d.name}</h3>
                                        <p class="product-desc">${d.description}</p>
                                    </div>
                                    <div>
                                        <div class="product-footer" style="flex-wrap: wrap; gap: 12px;">
                                            <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${d.name}', '${d.image}')" style="width: 100%; justify-content: center; border-color: var(--accent); color: var(--accent); padding: 12px; font-weight: 700;">Ver en Studio 2D &rarr;</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;}).join('')}
                    </div>
                    <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollCategoryRow('${catIndex}', 1)">&#10095;</button>
                </div>
                ${hasMore ? `
                    <div id="extra-row-${catIndex}" style="display: none; margin-top: 24px;">
                        <h4 style="font-size: 0.9rem; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 16px; text-transform: uppercase;">Diseños adicionales</h4>
                        <div class="product-grid">
                            ${extraDesigns.map((d, index) => {
                                const isLiked = wishlist.some(item => item.id === d.id);
                                return `
                                <div class="design-card" data-id="${d.id}" style="opacity: 1;">
                                    <div class="product-img-wrapper">
                                        <span class="product-badge">${d.category}</span>
                                        <button class="wishlist-heart-btn ${isLiked ? 'active' : ''}" data-wishlist-id="${d.id}" onclick="window.toggleWishlist('${d.id}', '${d.name.replace(/'/g, "\\'")}', '${d.category}', '${d.image}', '${(d.description || '').replace(/'/g, "\\'")}', event)" title="Guardar en Favoritos">
                                            <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                        </button>
                                        <img src="${d.image}" alt="${d.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                    </div>
                                    <div class="product-info">
                                        <div>
                                            <h3 class="product-name">${d.name}</h3>
                                            <p class="product-desc">${d.description}</p>
                                        </div>
                                        <div>
                                            <div class="product-footer">
                                            <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${d.name}', '${d.image}')" style="width: 100%; justify-content: center; border-color: var(--accent); color: var(--accent); padding: 12px; font-weight: 700;">Ver en Studio 2D &rarr;</button>
                                        </div>
                                        </div>
                                    </div>
                                </div>
                            `;}).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
    container.dataset.initialized = 'true';

    container.querySelectorAll('.category-horizontal-scroll').forEach(row => {
        const previousScroll = scrollPositions.get(row.id);
        if (previousScroll !== undefined) row.scrollLeft = previousScroll;
    });
    window.scrollTo({ top: pageScroll, behavior: 'auto' });

    if (categories.length > 0) {
        requestIdleCallback(() => {
            document.querySelectorAll('.category-horizontal-scroll').forEach(row => {
                row.querySelectorAll('img').forEach(img => {
                    if (!img.getAttribute('src')) return;
                    img.loading = 'lazy';
                    img.decoding = 'async';
                });
            });
        }, { timeout: 1500 });
    }

    setTimeout(() => {
        document.querySelectorAll('.product-img-wrapper, .design-card .product-img-wrapper').forEach(wrapper => {
            if (!wrapper.querySelector('.image-skeleton')) {
                const skeleton = document.createElement('div');
                skeleton.className = 'image-skeleton';
                wrapper.insertBefore(skeleton, wrapper.firstChild);
            }
            const img = wrapper.querySelector('img');
            if (img) {
                if (img.complete) {
                    img.classList.add('loaded');
                    wrapper.querySelector('.image-skeleton')?.remove();
                } else {
                    img.addEventListener('load', () => {
                        img.classList.add('loaded');
                        wrapper.querySelector('.image-skeleton')?.remove();
                    });
                }
            }
        });

        document.querySelectorAll('.category-horizontal-scroll').forEach(scrollRow => {
            const cards = scrollRow.querySelectorAll('.design-card');
            const isMobile = window.matchMedia('(max-width: 768px)').matches;

            const updateCoverflow = () => {
                if (scrollRow.dataset.coverflowBusy === 'true') return;
                scrollRow.dataset.coverflowBusy = 'true';
                requestAnimationFrame(() => {
                    scrollRow.dataset.coverflowBusy = 'false';
                const rowRect = scrollRow.getBoundingClientRect();
                const rowCenter = rowRect.left + rowRect.width / 2;
                    let closestCard = null;
                    let closestDistance = Infinity;

                cards.forEach(card => {
                    const cardRect = card.getBoundingClientRect();
                    const cardCenter = cardRect.left + cardRect.width / 2;
                    const distance = Math.abs(rowCenter - cardCenter);
                        if (distance < closestDistance) {
                            closestDistance = distance;
                            closestCard = card;
                        }
                });
                    cards.forEach(card => card.classList.toggle('coverflow-center', card === closestCard));
                    if (isMobile) scrollRow.dataset.coverflowReady = 'true';
                });
            };

            scrollRow.addEventListener('scroll', updateCoverflow);
            updateCoverflow();
        });
    }, 100);
}

function appendNewDesignCards(designs) {
    const container = document.getElementById('designs-categories-container');
    if (!container) return;

    const existingIds = new Set(
        Array.from(container.querySelectorAll('.design-card[data-id]')).map(card => card.dataset.id)
    );
    const newDesigns = designs.filter(design => design && design.id && !existingIds.has(design.id));
    if (newDesigns.length === 0) return;

    newDesigns.forEach(design => {
        const category = design.category || 'General';
        let block = Array.from(container.querySelectorAll('.category-block')).find(item =>
            item.querySelector('.category-title')?.textContent.startsWith(category)
        );

        if (!block) {
            const section = document.createElement('div');
            section.className = 'category-block';
            section.innerHTML = `<div class="category-header-row"><h3 class="category-title">${category}</h3></div>
                <div class="category-scroll-wrapper">
                    <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollCategoryRow(0, -1)">&#10094;</button>
                    <div class="category-horizontal-scroll"></div>
                    <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollCategoryRow(0, 1)">&#10095;</button>
                </div>`;
            container.appendChild(section);
            block = section;
        }

        const row = block.querySelector('.category-horizontal-scroll');
        const card = document.createElement('div');
        card.className = 'design-card';
        card.dataset.id = design.id;
        const safeName = (design.name || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const safeDescription = (design.description || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const safeCategory = (design.category || 'General').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const safeNameJs = (design.name || '').replace(/'/g, "\\'");
        const safeCategoryJs = (design.category || 'General').replace(/'/g, "\\'");
        const safeDescriptionJs = (design.description || '').replace(/'/g, "\\'");
        const safeImageJs = (design.image || '').replace(/'/g, "\\'");
        const isLiked = wishlist.some(item => item.id === design.id);
        card.innerHTML = `
            <div class="product-img-wrapper">
                <span class="product-badge">${safeCategory}</span>
                <button class="wishlist-heart-btn ${isLiked ? 'active' : ''}" data-wishlist-id="${design.id}" onclick="window.toggleWishlist('${design.id}', '${safeNameJs}', '${safeCategoryJs}', '${safeImageJs}', '${safeDescriptionJs}', event)" title="Guardar en Favoritos">
                    <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </button>
                <div class="image-skeleton"></div>
                <img alt="${safeName}" loading="eager" decoding="async">
            </div>
            <div class="product-info">
                <h3 class="product-name">${safeName}</h3>
                <p class="product-desc">${safeDescription}</p>
                <div class="product-footer" style="flex-wrap: wrap; gap: 12px;">
                    <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${safeNameJs}', '${safeImageJs}')" style="width: 100%; justify-content: center; border-color: var(--accent); color: var(--accent); padding: 12px; font-weight: 700;">Ver en Studio 2D &rarr;</button>
                </div>
            </div>`;
        row.appendChild(card);
        const img = card.querySelector('img');
        img.src = design.image;
        img.addEventListener('load', () => {
            img.classList.add('loaded');
            card.querySelector('.image-skeleton')?.remove();
        }, { once: true });
        img.addEventListener('error', () => {
            img.classList.add('loaded');
            card.querySelector('.image-skeleton')?.remove();
            img.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop';
        }, { once: true });
    });

    container.querySelectorAll('.category-horizontal-scroll').forEach(row => {
        updateCoverflowForRow(row);
        if (!row.dataset.coverflowBound) {
            row.addEventListener('scroll', () => updateCoverflowForRow(row), { passive: true });
            row.dataset.coverflowBound = 'true';
        }
    });
}

function updateCoverflowForRow(row) {
    if (!row) return;
    const cards = Array.from(row.querySelectorAll('.design-card'));
    if (cards.length === 0) return;
    const rect = row.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    let closest = null;
    let closestDistance = Infinity;
    cards.forEach(card => {
        const cardRect = card.getBoundingClientRect();
        const distance = Math.abs(cardRect.left + cardRect.width / 2 - center);
        if (distance < closestDistance) {
            closest = card;
            closestDistance = distance;
        }
    });
    cards.forEach(card => card.classList.toggle('coverflow-center', card === closest));
}

const designImageObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
            designImageObserver.unobserve(img);
        });
    }, { rootMargin: '300px 0px', threshold: 0.01 })
    : null;

function observeDesignImage(img) {
    if (!img) return;
    if (designImageObserver) designImageObserver.observe(img);
    else if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
    }
}

window.globalSearch = async function(query) {
    const q = query.toLowerCase().trim();

    // Filter categorized products
    await renderProducts(q);

    // Filter categorized designs
    await renderCategorizedDesigns(q);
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

export async function renderProducts(searchQuery = '') {
    const container = document.getElementById('product-categories-container');
    if (!container) return;

    let products = await getProducts();

    const query = searchQuery.toLowerCase().trim();
    if (query) {
        products = products.filter(p =>
            (p.name && p.name.toLowerCase().includes(query)) ||
            (p.description && p.description.toLowerCase().includes(query))
        );
    }

    if (products.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 40px;">No se encontraron camisetas que coincidan con "${searchQuery}".</p>`;
        return;
    }

    const limitedProducts = products.slice(0, 15);
    const extraProducts = products.slice(15);
    const hasMore = extraProducts.length > 0;

    container.innerHTML = `
        <div class="category-block" style="margin-bottom: 0;">
            ${hasMore ? `
            <div class="category-header-row" style="border-bottom: none; margin-bottom: 16px; padding-bottom: 0;">
                <div></div>
                <button class="see-more-link" onclick="window.toggleSeeMoreProduct('all', 0)" id="see-more-prod-btn-0">Ver más camisetas (${extraProducts.length} más)</button>
            </div>
            ` : ''}
            <div class="category-scroll-wrapper">
                <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollProductRow(0, -1)">&#10094;</button>
                <div class="category-horizontal-scroll" id="scroll-prod-row-0">
                    ${limitedProducts.map((p, index) => {
                        const usdPrice = parseFloat(p.price) || 0;
                        const copPrice = Math.round(usdPrice * 3490.17);
                        const formattedCop = copPrice.toLocaleString('es-CO');
                        return `
                        <div class="design-card ${index === 0 ? 'coverflow-center' : ''}" data-id="${p.id}" id="prod-0-${index}" style="min-width: 320px;">
                            <div class="product-img-wrapper" style="background: #080808;">
                                <span class="product-badge">${p.badge || 'Oversized'}</span>
                                <img src="${p.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'">
                            </div>
                            <div class="product-info">
                                <div>
                                    <h3 class="product-name">${p.name}</h3>
                                    <p class="product-desc">${p.description}</p>
                                </div>
                                <div>
                                    <div style="margin-bottom: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
                                        ${(p.sizes || ['S', 'M', 'L', 'XL']).map(s => `<span style="font-size:0.7rem; padding: 4px 10px; border: 1px solid var(--border); color: var(--text-muted);">${s}</span>`).join('')}
                                    </div>
                                    <div class="product-footer" style="flex-wrap: wrap; gap: 10px;">
                                        <span class="product-price" style="font-size: 0.9rem;">$${usdPrice.toFixed(2)} USD <small style="display:block; font-size:0.75rem; color:var(--text-muted); font-family:var(--font-sans);">$${formattedCop} COP</small></span>
                                        <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                                            <a href="https://wa.me/573124205188?text=${encodeURIComponent('Hola 7SIETEDOBLE7, quiero solicitar información de esta camiseta: ' + p.name + ' ($' + usdPrice.toFixed(2) + ' USD / $' + formattedCop + ' COP)')}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por WhatsApp">WhatsApp</a>
                                            <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por Instagram">Instagram</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;}).join('')}
                </div>
                <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollProductRow(0, 1)">&#10095;</button>
            </div>
            ${hasMore ? `
                <div id="extra-prod-row-0" style="display: none; margin-top: 24px;">
                    <h4 style="font-size: 0.9rem; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 16px; text-transform: uppercase;">Camisetas adicionales</h4>
                    <div class="product-grid">
                        ${extraProducts.map((p, index) => {
                            const usdPrice = parseFloat(p.price) || 0;
                            const copPrice = Math.round(usdPrice * 3490.17);
                            const formattedCop = copPrice.toLocaleString('es-CO');
                            return `
                            <div class="design-card" data-id="${p.id}" style="opacity: 1;">
                                <div class="product-img-wrapper" style="background: #080808;">
                                    <span class="product-badge">${p.badge || 'Oversized'}</span>
                                    <img src="${p.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'">
                                </div>
                                <div class="product-info">
                                    <div>
                                        <h3 class="product-name">${p.name}</h3>
                                        <p class="product-desc">${p.description}</p>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
                                            ${(p.sizes || ['S', 'M', 'L', 'XL']).map(s => `<span style="font-size:0.7rem; padding: 4px 10px; border: 1px solid var(--border); color: var(--text-muted);">${s}</span>`).join('')}
                                        </div>
                                        <div class="product-footer" style="flex-wrap: wrap; gap: 10px;">
                                            <span class="product-price" style="font-size: 0.9rem;">$${usdPrice.toFixed(2)} USD <small style="display:block; font-size:0.75rem; color:var(--text-muted); font-family:var(--font-sans);">$${formattedCop} COP</small></span>
                                            <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                                                <a href="https://wa.me/573124205188?text=${encodeURIComponent('Hola 7SIETEDOBLE7, quiero solicitar información de esta camiseta: ' + p.name + ' ($' + usdPrice.toFixed(2) + ' USD / $' + formattedCop + ' COP)')}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por WhatsApp">WhatsApp</a>
                                                <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por Instagram">Instagram</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;}).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    setTimeout(() => {
        document.querySelectorAll('.product-img-wrapper, .design-card .product-img-wrapper').forEach(wrapper => {
            if (!wrapper.querySelector('.image-skeleton')) {
                const skeleton = document.createElement('div');
                skeleton.className = 'image-skeleton';
                wrapper.insertBefore(skeleton, wrapper.firstChild);
            }
            const img = wrapper.querySelector('img');
            if (img) {
                if (img.complete) {
                    img.classList.add('loaded');
                    wrapper.querySelector('.image-skeleton')?.remove();
                } else {
                    img.addEventListener('load', () => {
                        img.classList.add('loaded');
                        wrapper.querySelector('.image-skeleton')?.remove();
                    });
                }
            }
        });

        const scrollRow = document.getElementById('scroll-prod-row-0');
        if (scrollRow) {
            const cards = scrollRow.querySelectorAll('.design-card');
            const isMobile = window.matchMedia('(max-width: 768px)').matches;
            const updateCoverflow = () => {
                if (scrollRow.dataset.coverflowBusy === 'true') return;
                scrollRow.dataset.coverflowBusy = 'true';
                requestAnimationFrame(() => {
                    scrollRow.dataset.coverflowBusy = 'false';
                const rowRect = scrollRow.getBoundingClientRect();
                const rowCenter = rowRect.left + rowRect.width / 2;
                    let closestCard = null;
                    let closestDistance = Infinity;

                cards.forEach(card => {
                    const cardRect = card.getBoundingClientRect();
                    const cardCenter = cardRect.left + cardRect.width / 2;
                    const distance = Math.abs(rowCenter - cardCenter);
                        if (distance < closestDistance) {
                            closestDistance = distance;
                            closestCard = card;
                        }
                });
                    cards.forEach(card => card.classList.toggle('coverflow-center', card === closestCard));
                    if (isMobile) scrollRow.dataset.coverflowReady = 'true';
                });
            };

            scrollRow.addEventListener('scroll', updateCoverflow);
            updateCoverflow();
        }
    }, 100);
}

window.scrollProductRow = function(catIndex, direction) {
    const row = document.getElementById(`scroll-prod-row-${catIndex}`);
    if (row) {
        const scrollAmount = Math.max(row.clientWidth * 0.85, 320);
        row.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }
};

window.toggleSeeMoreProduct = function(categoryName, catIndex) {
    const extraRow = document.getElementById(`extra-prod-row-${catIndex}`);
    const btn = document.getElementById(`see-more-prod-btn-${catIndex}`);
    if (extraRow) {
        if (extraRow.style.display === 'none' || !extraRow.style.display) {
            extraRow.style.display = 'block';
            if (btn) btn.textContent = 'Ocultar adicionales';
            extraRow.scrollIntoView({ behavior: 'smooth' });
        } else {
            extraRow.style.display = 'none';
            if (btn) btn.textContent = `Ver más camisetas`;
        }
    }
};
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('7sd7_theme', theme);
  const dark = theme === 'dark';
  const buttons = [
    document.getElementById('theme-toggle'),
    document.getElementById('theme-toggle-mobile')
  ];
  buttons.forEach(button => {
    if (!button) return;
    button.textContent = dark ? '☀️ Claro' : '🌙 Oscuro';
    button.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  });
}

function initThemeToggle() {
  const saved = localStorage.getItem('7sd7_theme');
  const initial = saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(initial);

  ['theme-toggle', 'theme-toggle-mobile'].forEach(id => {
    const button = document.getElementById(id);
    if (!button) return;
    button.addEventListener('click', () => {
      applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  });
}

initThemeToggle();
