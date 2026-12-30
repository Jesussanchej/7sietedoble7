(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();async function e(){try{let e=await fetch(`./data/store.json?`+Date.now());if(!e.ok)throw Error(`Network response not ok`);let t=await e.json();try{localStorage.setItem(`s7_store_cache`,JSON.stringify(t))}catch(e){console.warn(`Could not cache store in localStorage:`,e)}return{data:t,sha:null}}catch(e){console.error(`Error fetching store.json, falling back to localStorage cache:`,e);try{let e=localStorage.getItem(`s7_store_cache`);if(e)return{data:JSON.parse(e),sha:null}}catch(e){console.error(`Error reading localStorage cache:`,e)}return{data:{products:[],designs:[],categories:[`FUTBOL`,`SERIES`,`CANTANTES`,`COMIQUITAS`,`URBAN`]},sha:null}}}async function t(){try{let{data:t}=await e();return t.products||[]}catch(e){return console.error(`Error fetching products:`,e),[]}}async function n(){try{let{data:t}=await e();return t.designs||[]}catch(e){return console.error(`Error fetching designs:`,e),[]}}var r=JSON.parse(localStorage.getItem(`7sd7_wishlist`)||`[]`);function i(){document.querySelectorAll(`#wishlist-count, #wishlist-footer-count, #mobile-wishlist-count`).forEach(e=>{e&&(e.textContent=r.length)});let e=document.getElementById(`wishlist-items-container`);e&&(e.innerHTML=r.length===0?`<p style="color: var(--text-muted); text-align: center; margin-top: 40px;">No tienes diseños guardados aún. Haz clic en el corazón ❤️ de cualquier diseño para guardarlo.</p>`:r.map(e=>`
        <div class="cart-item" style="flex-direction: column; align-items: stretch; gap: 12px;">
            <div style="display: flex; gap: 14px; align-items: center;">
                <img src="${e.image}" alt="${e.name}" style="width: 60px; height: 72px; object-fit: cover; border-radius: 8px;">
                <div class="cart-item-details" style="flex-grow: 1;">
                    <div class="cart-item-title">${e.name}</div>
                    <div class="cart-item-price">${e.category}</div>
                </div>
                <button onclick="window.toggleWishlist('${e.id}', '', '', '', '', event)" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.4rem;" title="Eliminar">&times;</button>
            </div>
            <div style="display: flex; gap: 8px;">
                <button onclick="window.addDesignToShirt('${e.name.replace(/'/g,`\\'`)}', '${e.image}'); window.toggleWishlistDrawer();" class="admin-link-btn" style="flex: 1; text-align: center; justify-content: center; padding: 8px; font-size: 0.7rem; border-color: var(--accent); color: var(--accent);">⚡ Probar en Studio 2D</button>
            </div>
        </div>
    `).join(``))}async function a(e=``){let t=document.getElementById(`designs-categories-container`);if(!t)return;let i=await n(),a=e.toLowerCase().trim();a&&(i=i.filter(e=>e.name&&e.name.toLowerCase().includes(a)||e.category&&e.category.toLowerCase().includes(a)||e.description&&e.description.toLowerCase().includes(a)));let o={};i.forEach(e=>{let t=e.category||`General`;o[t]||(o[t]=[]),o[t].push(e)});let s=Object.keys(o);s.length===0?t.innerHTML=`<p style="color:var(--text-muted); text-align:center; padding: 40px;">No se encontraron diseños que coincidan con "${e}".</p>`:(t.innerHTML=s.map((e,t)=>{let n=o[e],i=n.slice(0,15),a=n.slice(15),s=a.length>0;return`
            <div class="category-block">
                <div class="category-header-row">
                    <h3 class="category-title" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">${e} (${n.length})</h3>
                    ${s?`<button class="see-more-link" onclick="window.toggleSeeMore('${e}', ${t})" id="see-more-btn-${t}">Ver más de esta categoría (${a.length} más)</button>`:``}
                </div>
                <div class="category-scroll-wrapper">
                    <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollCategoryRow('${t}', -1)">&#10094;</button>
                    <div class="category-horizontal-scroll" id="scroll-row-${t}">
                        ${i.map((e,n)=>{let i=r.some(t=>t.id===e.id);return`
                            <div class="design-card ${n===0?`coverflow-center`:``}" data-id="${e.id}" id="design-${t}-${n}">
                                <div class="product-img-wrapper">
                                    <span class="product-badge">${e.category}</span>
                                    <button class="wishlist-heart-btn ${i?`active`:``}" data-wishlist-id="${e.id}" onclick="window.toggleWishlist('${e.id}', '${e.name.replace(/'/g,`\\'`)}', '${e.category}', '${e.image}', '${(e.description||``).replace(/'/g,`\\'`)}', event)" title="Guardar en Favoritos">
                                        <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                    </button>
                                    <img src="${e.image}" alt="${e.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                </div>
                                <div class="product-info">
                                    <div>
                                        <h3 class="product-name">${e.name}</h3>
                                        <p class="product-desc">${e.description}</p>
                                    </div>
                                    <div>
                                        <div class="product-footer" style="flex-wrap: wrap; gap: 12px;">
                                            <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${e.name}', '${e.image}')" style="width: 100%; justify-content: center; border-color: var(--accent); color: var(--accent); padding: 12px; font-weight: 700;">Ver en Studio 2D &rarr;</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `}).join(``)}
                    </div>
                    <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollCategoryRow('${t}', 1)">&#10095;</button>
                </div>
                ${s?`
                    <div id="extra-row-${t}" style="display: none; margin-top: 24px;">
                        <h4 style="font-size: 0.9rem; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 16px; text-transform: uppercase;">// Diseños adicionales (${a.length})</h4>
                        <div class="product-grid">
                            ${a.map((e,t)=>{let n=r.some(t=>t.id===e.id);return`
                                <div class="design-card" data-id="${e.id}" style="opacity: 1;">
                                    <div class="product-img-wrapper">
                                        <span class="product-badge">${e.category}</span>
                                        <button class="wishlist-heart-btn ${n?`active`:``}" data-wishlist-id="${e.id}" onclick="window.toggleWishlist('${e.id}', '${e.name.replace(/'/g,`\\'`)}', '${e.category}', '${e.image}', '${(e.description||``).replace(/'/g,`\\'`)}', event)" title="Guardar en Favoritos">
                                            <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                        </button>
                                        <img src="${e.image}" alt="${e.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop'">
                                    </div>
                                    <div class="product-info">
                                        <div>
                                            <h3 class="product-name">${e.name}</h3>
                                            <p class="product-desc">${e.description}</p>
                                        </div>
                                        <div>
                                            <div class="product-footer">
                                            <button class="add-to-cart-btn" onclick="window.addDesignToShirt('${e.name}', '${e.image}')" style="width: 100%; justify-content: center; border-color: var(--accent); color: var(--accent); padding: 12px; font-weight: 700;">Ver en Studio 2D &rarr;</button>
                                        </div>
                                        </div>
                                    </div>
                                </div>
                            `}).join(``)}
                        </div>
                    </div>
                `:``}
            </div>
        `}).join(``),setTimeout(()=>{document.querySelectorAll(`.product-img-wrapper, .design-card .product-img-wrapper`).forEach(e=>{if(!e.querySelector(`.image-skeleton`)){let t=document.createElement(`div`);t.className=`image-skeleton`,e.insertBefore(t,e.firstChild)}let t=e.querySelector(`img`);t&&(t.complete?(t.classList.add(`loaded`),e.querySelector(`.image-skeleton`)?.remove()):t.addEventListener(`load`,()=>{t.classList.add(`loaded`),e.querySelector(`.image-skeleton`)?.remove()}))}),document.querySelectorAll(`.category-horizontal-scroll`).forEach(e=>{let t=e.querySelectorAll(`.design-card`),n=()=>{let n=e.getBoundingClientRect(),r=n.left+n.width/2;t.forEach(e=>{let t=e.getBoundingClientRect(),n=t.left+t.width/2;Math.abs(r-n)<t.width*.5?e.classList.add(`coverflow-center`):e.classList.remove(`coverflow-center`)})};e.addEventListener(`scroll`,n),n()})},100))}async function o(e=``){let n=document.getElementById(`product-categories-container`);if(!n)return;let r=await t(),i=e.toLowerCase().trim();if(i&&(r=r.filter(e=>e.name&&e.name.toLowerCase().includes(i)||e.description&&e.description.toLowerCase().includes(i))),r.length===0){n.innerHTML=`<p style="color:var(--text-muted); text-align:center; padding: 40px;">No se encontraron camisetas que coincidan con "${e}".</p>`;return}let a=r.slice(0,15),o=r.slice(15),s=o.length>0;n.innerHTML=`
        <div class="category-block" style="margin-bottom: 0;">
            ${s?`
            <div class="category-header-row" style="border-bottom: none; margin-bottom: 16px; padding-bottom: 0;">
                <div></div>
                <button class="see-more-link" onclick="window.toggleSeeMoreProduct('all', 0)" id="see-more-prod-btn-0">Ver más camisetas (${o.length} más)</button>
            </div>
            `:``}
            <div class="category-scroll-wrapper">
                <button class="scroll-arrow-btn scroll-arrow-left" onclick="window.scrollProductRow(0, -1)">&#10094;</button>
                <div class="category-horizontal-scroll" id="scroll-prod-row-0">
                    ${a.map((e,t)=>{let n=parseFloat(e.price)||0,r=Math.round(n*3490.17).toLocaleString(`es-CO`);return`
                        <div class="design-card ${t===0?`coverflow-center`:``}" data-id="${e.id}" id="prod-0-${t}" style="min-width: 320px;">
                            <div class="product-img-wrapper" style="background: #080808;">
                                <span class="product-badge">${e.badge||`Oversized`}</span>
                                <img src="${e.image||`https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop`}" alt="${e.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'">
                            </div>
                            <div class="product-info">
                                <div>
                                    <h3 class="product-name">${e.name}</h3>
                                    <p class="product-desc">${e.description}</p>
                                </div>
                                <div>
                                    <div style="margin-bottom: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
                                        ${(e.sizes||[`S`,`M`,`L`,`XL`]).map(e=>`<span style="font-size:0.7rem; padding: 4px 10px; border: 1px solid var(--border); color: var(--text-muted);">${e}</span>`).join(``)}
                                    </div>
                                    <div class="product-footer" style="flex-wrap: wrap; gap: 10px;">
                                        <span class="product-price" style="font-size: 0.9rem;">$${n.toFixed(2)} USD <small style="display:block; font-size:0.75rem; color:var(--text-muted); font-family:var(--font-sans);">$${r} COP</small></span>
                                        <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                                            <a href="https://wa.me/573124205188?text=${encodeURIComponent(`Hola 7SIETEDOBLE7, quiero solicitar información de esta camiseta: `+e.name+` ($`+n.toFixed(2)+` USD / $`+r+` COP)`)}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por WhatsApp">WhatsApp</a>
                                            <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por Instagram">Instagram</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `}).join(``)}
                </div>
                <button class="scroll-arrow-btn scroll-arrow-right" onclick="window.scrollProductRow(0, 1)">&#10095;</button>
            </div>
            ${s?`
                <div id="extra-prod-row-0" style="display: none; margin-top: 24px;">
                    <h4 style="font-size: 0.9rem; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 16px; text-transform: uppercase;">// Camisetas adicionales (${o.length})</h4>
                    <div class="product-grid">
                        ${o.map((e,t)=>{let n=parseFloat(e.price)||0,r=Math.round(n*3490.17).toLocaleString(`es-CO`);return`
                            <div class="design-card" data-id="${e.id}" style="opacity: 1;">
                                <div class="product-img-wrapper" style="background: #080808;">
                                    <span class="product-badge">${e.badge||`Oversized`}</span>
                                    <img src="${e.image||`https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop`}" alt="${e.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop'">
                                </div>
                                <div class="product-info">
                                    <div>
                                        <h3 class="product-name">${e.name}</h3>
                                        <p class="product-desc">${e.description}</p>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
                                            ${(e.sizes||[`S`,`M`,`L`,`XL`]).map(e=>`<span style="font-size:0.7rem; padding: 4px 10px; border: 1px solid var(--border); color: var(--text-muted);">${e}</span>`).join(``)}
                                        </div>
                                        <div class="product-footer" style="flex-wrap: wrap; gap: 10px;">
                                            <span class="product-price" style="font-size: 0.9rem;">$${n.toFixed(2)} USD <small style="display:block; font-size:0.75rem; color:var(--text-muted); font-family:var(--font-sans);">$${r} COP</small></span>
                                            <div style="display: flex; gap: 8px; width: 100%; justify-content: space-between;">
                                                <a href="https://wa.me/573124205188?text=${encodeURIComponent(`Hola 7SIETEDOBLE7, quiero solicitar información de esta camiseta: `+e.name+` ($`+n.toFixed(2)+` USD / $`+r+` COP)`)}" target="_blank" class="admin-link-btn" style="border-color: #25d366; color: #25d366; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por WhatsApp">WhatsApp</a>
                                                <a href="https://ig.me/m/7doblesiete7" target="_blank" class="admin-link-btn" style="border-color: #e1306c; color: #e1306c; padding: 8px 12px; flex: 1; text-align: center; font-size: 0.75rem;" title="Solicitar por Instagram">Instagram</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `}).join(``)}
                    </div>
                </div>
            `:``}
        </div>
    `,setTimeout(()=>{document.querySelectorAll(`.product-img-wrapper, .design-card .product-img-wrapper`).forEach(e=>{if(!e.querySelector(`.image-skeleton`)){let t=document.createElement(`div`);t.className=`image-skeleton`,e.insertBefore(t,e.firstChild)}let t=e.querySelector(`img`);t&&(t.complete?(t.classList.add(`loaded`),e.querySelector(`.image-skeleton`)?.remove()):t.addEventListener(`load`,()=>{t.classList.add(`loaded`),e.querySelector(`.image-skeleton`)?.remove()}))});let e=document.getElementById(`scroll-prod-row-0`);if(e){let t=e.querySelectorAll(`.design-card`),n=()=>{let n=e.getBoundingClientRect(),r=n.left+n.width/2;t.forEach(e=>{let t=e.getBoundingClientRect(),n=t.left+t.width/2;Math.abs(r-n)<t.width*.5?e.classList.add(`coverflow-center`):e.classList.remove(`coverflow-center`)})};e.addEventListener(`scroll`,n),n()}},100)}window.toggleWishlist=function(e,t,n,a,o,s){s&&s.stopPropagation();let c=r.findIndex(t=>t.id===e);c>-1?r.splice(c,1):r.push({id:e,name:t,category:n,image:a,description:o}),localStorage.setItem(`7sd7_wishlist`,JSON.stringify(r)),i(),document.querySelectorAll(`[data-wishlist-id="${e}"]`).forEach(t=>{r.some(t=>t.id===e)?t.classList.add(`active`):t.classList.remove(`active`)})},window.toggleWishlistDrawer=function(){let e=document.getElementById(`wishlist-drawer`);e&&(e.classList.toggle(`open`),i())},window.sendWishlistToWhatsApp=function(){if(r.length===0){alert(`No tienes diseños en tus favoritos para enviar.`);return}let e=`Hola 7DOBLESIETE7, quiero consultar por mis diseños favoritos guardados:
`;r.forEach((t,n)=>{e+=`${n+1}. ${t.name} (${t.category})
`});let t=`https://wa.me/573124205188?text=${encodeURIComponent(e)}`;window.open(t,`_blank`)},window.toggleMobileMenu=function(){let e=document.getElementById(`mobile-dropdown-menu`);e&&e.classList.toggle(`open`)},document.addEventListener(`DOMContentLoaded`,async()=>{(function(){if(typeof Lenis<`u`&&typeof gsap<`u`&&typeof ScrollTrigger<`u`){gsap.registerPlugin(ScrollTrigger);let e=new Lenis({lerp:.08,smoothWheel:!0});e.on(`scroll`,ScrollTrigger.update),gsap.ticker.add(t=>{e.raf(t*1e3)}),gsap.ticker.lagSmoothing(0),gsap.to(`#hero-bg`,{scrollTrigger:{trigger:`.hero`,start:`top top`,end:`bottom top`,scrub:!0},scale:1.25,opacity:.2,y:100}),gsap.utils.toArray(`.section-title, .category-title`).forEach(e=>{gsap.from(e,{scrollTrigger:{trigger:e,start:`top 85%`,toggleActions:`play none none reverse`},y:50,opacity:0,duration:1,ease:`power3.out`})})}})(),await a(),await o(),function(){let e=document.getElementById(`custom-model-select`),t=document.getElementById(`preview-shirt-img`);document.getElementById(`preview-design-img`);let n=document.getElementById(`custom-size`),r=document.getElementById(`custom-wa-btn`),i=document.getElementById(`studio-price-display`),a=`Oversized Negra Premium`,o=`Ninguno`,s=18;function c(){if(!r)return;let e=n&&n.value||`L`,t=s.toLocaleString(`es-CO`),i=`Hola 7DOBLESIETE7, quiero solicitar una camiseta personalizada:
• Camiseta Base: ${a}
• Diseño Estampado: ${o}
• Talla: ${e}
• Precio: $${t} COP`;r.href=`https://wa.me/573124205188?text=${encodeURIComponent(i)}`}function l(e){let t=4e4,n=`15$`;if(e.toLowerCase().includes(`oversized`)&&(t=5e4,n=`18$`),s=t,i){let e=t.toLocaleString(`es-CO`);i.textContent=`${e} COP / ${n}`,i.style.fontSize=`1.25rem`}}window.setStudioDesign=function(e,t){o=e;let n=document.getElementById(`preview-design-img`),r=document.getElementById(`preview-design-placeholder`);n&&t&&(n.src=t,n.style.display=`block`,r&&(r.style.display=`none`)),c();let i=document.getElementById(`customizer`);i&&i.scrollIntoView({behavior:`smooth`})},n&&n.addEventListener(`change`,c),e&&t&&e.addEventListener(`change`,n=>{a=e.options[e.selectedIndex].text,t.src=n.target.value,l(a),c()}),l(a),c()}(),i()}),window.globalSearch=async function(e){let t=e.toLowerCase().trim();await o(t),await a(t)},window.scrollCategoryRow=function(e,t){let n=document.getElementById(`scroll-row-${e}`);if(n){let e=Math.max(n.clientWidth*.85,320);n.scrollBy({left:t*e,behavior:`smooth`})}},window.toggleSeeMore=function(e,t){let n=document.getElementById(`extra-row-${t}`),r=document.getElementById(`see-more-btn-${t}`);n&&(n.style.display===`none`||!n.style.display?(n.style.display=`block`,r&&(r.textContent=`Ocultar adicionales`),n.scrollIntoView({behavior:`smooth`})):(n.style.display=`none`,r&&(r.textContent=`Ver más de esta categoría`)))},window.addDesignToShirt=function(e,t){typeof window.setStudioDesign==`function`&&window.setStudioDesign(e,t)},window.scrollProductRow=function(e,t){let n=document.getElementById(`scroll-prod-row-${e}`);if(n){let e=Math.max(n.clientWidth*.85,320);n.scrollBy({left:t*e,behavior:`smooth`})}},window.toggleSeeMoreProduct=function(e,t){let n=document.getElementById(`extra-prod-row-${t}`),r=document.getElementById(`see-more-prod-btn-${t}`);n&&(n.style.display===`none`||!n.style.display?(n.style.display=`block`,r&&(r.textContent=`Ocultar adicionales`),n.scrollIntoView({behavior:`smooth`})):(n.style.display=`none`,r&&(r.textContent=`Ver más camisetas`)))};