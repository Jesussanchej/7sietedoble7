import { getProducts } from './store.js';

let cart = JSON.parse(localStorage.getItem('s7_cart_v1')) || [];
let threeShirtGroup = null;
let threeMaterial = null;
let threeCanvasTexture = null;

document.addEventListener('DOMContentLoaded', () => {
    initLenisAndGSAP();
    renderProducts();
    updateCartUI();
    init3DStudio();
    initCartDrawer();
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

// Three.js 3D Interactive Shirt Studio (Photorealistic Organic Mockup Render Style)
function init3DStudio() {
    const container = document.getElementById('canvas-3d-container');
    if (!container || typeof THREE === 'undefined') return;

    // Scene, Camera, Renderer with High Quality ToneMapping
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);

    const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 4.2;
    camera.position.y = 0.1;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting setup matching professional product photography (Key, Fill, Rim, Floor Bounce)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xddeeff, 1.2);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.8);
    rimLight.position.set(0, -3, -4);
    scene.add(rimLight);

    // Subtle dark circular studio podium base
    const floorGeo = new THREE.CircleGeometry(2.5, 64);
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x080808,
        roughness: 0.9,
        metalness: 0.1
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.6;
    scene.add(floorMesh);

    // Dynamic Canvas Texture for Text Stamping
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 512;
    textCanvas.height = 512;
    const ctx = textCanvas.getContext('2d');

    function updateTexture(text) {
        ctx.fillStyle = '#141414';
        ctx.fillRect(0, 0, 512, 512);

        // Draw minimalist branding pattern
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 54px "Syne", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text || '7SD7', 256, 220);

        ctx.font = '18px "Inter", sans-serif';
        ctx.fillStyle = '#777777';
        ctx.fillText('// 7SIETEDOBLE7 STUDIO', 256, 300);

        if (threeCanvasTexture) threeCanvasTexture.needsUpdate = true;
    }

    updateTexture('7SD7');

    threeCanvasTexture = new THREE.CanvasTexture(textCanvas);

    // Material simulating heavyweight cotton fabric with bump/roughness
    threeMaterial = new THREE.MeshStandardMaterial({
        color: 0x0d0d0d,
        roughness: 0.85,
        metalness: 0.05,
        map: threeCanvasTexture
    });

    // Sculpting an organic, photorealistic oversized t-shirt silhouette using smoothly blended curved geometries
    const shirtGroup = new THREE.Group();

    // 1. Torso (Organic flared bottom hem resembling the reference photo)
    const torsoGeo = new THREE.CylinderGeometry(0.95, 1.25, 2.6, 64);
    torsoGeo.scale(1, 1, 0.6);
    const torsoMesh = new THREE.Mesh(torsoGeo, threeMaterial);
    shirtGroup.add(torsoMesh);

    // 2. Left Dropped Sleeve (Wide oversized boxy sleeve)
    const sleeveGeo = new THREE.CylinderGeometry(0.6, 0.65, 1.5, 32);
    sleeveGeo.rotateZ(Math.PI / 2.6);
    const leftSleeve = new THREE.Mesh(sleeveGeo, threeMaterial);
    leftSleeve.position.set(-1.3, 0.6, 0);
    shirtGroup.add(leftSleeve);

    // 3. Right Dropped Sleeve
    const rightSleeve = new THREE.Mesh(sleeveGeo, threeMaterial);
    rightSleeve.rotateZ(-Math.PI / 2.6);
    rightSleeve.position.set(1.3, 0.6, 0);
    shirtGroup.add(rightSleeve);

    // 4. Ribbed Collar Neckline (Rounded contour for photorealistic look)
    const collarGeo = new THREE.TorusGeometry(0.42, 0.08, 16, 48);
    collarGeo.rotateX(Math.PI / 2);
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x1f1f1f, roughness: 0.9 });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.set(0, 1.32, 0);
    shirtGroup.add(collarMesh);

    scene.add(shirtGroup);
    threeShirtGroup = shirtGroup;

    // Mouse Drag Orbit Rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        shirtGroup.rotation.y += deltaX * 0.008;
        shirtGroup.rotation.x += deltaY * 0.008;

        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Touch support for mobile
    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;

        shirtGroup.rotation.y += deltaX * 0.008;
        shirtGroup.rotation.x += deltaY * 0.008;

        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    window.addEventListener('touchend', () => {
        isDragging = false;
    });

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        if (!isDragging) {
            shirtGroup.rotation.y += 0.003; // Gentle idle rotation
        }
        renderer.render(scene, camera);
    }
    animate();

    // Window Resize
    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // Bind Controls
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
            if (threeMaterial) {
                threeMaterial.color.set(colorHex);
            }
        });
    });

    const addCustomBtn = document.getElementById('add-custom-to-cart');
    if (addCustomBtn) {
        addCustomBtn.addEventListener('click', () => {
            const customText = textInput ? textInput.value : '7SD7';
            const size = document.getElementById('custom-size').value;
            const customProduct = {
                id: 'custom-' + Date.now(),
                name: `3D STUDIO OVERSIZED [${customText}]`,
                price: 125.00,
                category: 'Studio 3D',
                image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
                description: `Camiseta 3D oversized personalizada con texto "${customText}". Talla ${size}.`,
                sizes: [size],
                badge: 'Studio 3D'
            };

            cart.push({ ...customProduct, qty: 1 });
            saveAndNotifyCart();
            alert('¡Tu creación 3D personalizada ha sido añadida a la bolsa!');
        });
    }
}

function renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const products = getProducts();

    if (products.length === 0) {
        grid.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center; padding: 40px;">No hay modelos disponibles en este momento. Visita el panel de administración para subir nuevos diseños.</p>`;
        return;
    }

    grid.innerHTML = products.map((p, index) => `
        <div class="product-card" data-id="${p.id}" style="opacity: 0; transform: translateY(40px);" id="prod-card-${index}">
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
                    <div class="product-footer">
                        <span class="product-price">$${parseFloat(p.price).toFixed(2)}</span>
                        <button class="add-to-cart-btn" onclick="window.addToCart('${p.id}')">Añadir a Bolsa</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    // Animate product cards in with GSAP when available
    setTimeout(() => {
        if (typeof gsap !== 'undefined') {
            products.forEach((_, index) => {
                const card = document.getElementById(`prod-card-${index}`);
                if (card) {
                    gsap.to(card, {
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 90%',
                            toggleActions: 'play none none none'
                        },
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        delay: index * 0.1
                    });
                }
            });
        } else {
            document.querySelectorAll('.product-card').forEach(c => {
                c.style.opacity = '1';
                c.style.transform = 'none';
            });
        }
    }, 100);
}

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

    if (totalEl) totalEl.textContent = `$${totalPrice.zIndex || totalPrice.toFixed(2)}`;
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
            alert('¡Gracias por tu pedido en 7SIETEDOBLE7! Redirigiendo a pasarela de pago segura...');
            cart = [];
            saveAndNotifyCart();
            drawer.classList.remove('open');
        });
    }
}
