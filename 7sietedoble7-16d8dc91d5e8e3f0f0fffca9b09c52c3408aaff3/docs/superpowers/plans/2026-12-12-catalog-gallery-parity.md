# Unificación de Sección de Camisetas Base con el Patrón de Galería de Diseños - Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar la sección de Camisetas Disponibles (`#catalog`) en `index.html` y `js/app.js` para que utilice exactamente el mismo patrón modular horizontal y de categorías que la Galería de Diseños (`#designs`), evitando el desplazamiento vertical masivo en dispositivos móviles e incorporando carruseles fluidos con flechas, indicador de cantidad, efecto coverflow y botones de expansión ("Ver más").

**Architecture:** Se reutilizará la lógica probada de `renderCategorizedDesigns` en `js/app.js` adaptándola para renderizar las camisetas base (`products`) agrupadas por categoría (o tipo de prenda ej. Oversized Fit vs Camisetas Clásicas), con carruseles horizontales, paginación de 15 elementos y botón de expansión. Se mantendrán intactas las tarjetas con precios en USD/COP, botones de WhatsApp/Instagram y la integración con Studio 2D.

**Tech Stack:** JavaScript (ES Modules), HTML5, CSS3, GSAP / Lenis (smooth scroll).

**Spec:** `docs/superpowers/plans/2026-12-12-catalog-gallery-parity.md`

## Global Constraints
- Mantener las respuestas y explicaciones en español.
- Mantener compatibilidad absoluta con la sincronización GitHub (`store.json`).
- Mantener los precios en USD y conversión automática a COP.
- Mantener los botones directos a WhatsApp, Instagram y el botón "Ver en Studio 2D".

## Review Focus
1. **Responsive en Móvil:** Asegurar que los carruseles horizontales de camisetas funcionen con suavidad táctil y no generen desbordes horizontales en la página (`overflow-x`).
2. **Búsqueda Global:** Verificar que `window.globalSearch` filtre tanto la galería de diseños como el nuevo catálogo categorizado de camisetas en tiempo real.
3. **Consistencia de Datos:** Comprobar que al hacer clic en una camiseta o enviarla, mantenga correctamente su nombre, precio, tallas e imagen.
4. **Carga Asíncrona:** Asegurar que las imágenes manejen correctamente sus esqueletos de carga (`image-skeleton`) y eventos `load`.
5. **Cero Scroll Masivo:** Verificar que en móvil el catálogo ocupe máximo 1-2 filas visuales por categoría antes de expandir.

---

### Task 1: Actualizar `renderProducts` en `js/app.js` al patrón categorizado y horizontal

**Files:**
- Modify: `js/app.js:418-477`
- Test: Verificación visual e interactiva en navegador

**Interfaces:**
- Consumes: `getProducts()` de `store.js`
- Produces: `renderProducts(searchQuery = '')` con estructura horizontal por categoría, flechas de scroll, contador y botón de expansión ("Ver más").

- [ ] **Step 1: Modificar `renderProducts` en `js/app.js` para agrupar productos por categoría/tipo e implementar carrusel horizontal idéntico a `renderCategorizedDesigns`**

```javascript
export async function renderProducts(searchQuery = '') {
    const container = document.getElementById('product-grid');
    if (!container) return; // O cambiar contenedor principal a product-categories-container si es necesario
    // ...
}
```

- [ ] **Step 2: Actualizar `index.html` para cambiar el contenedor `#product-grid` por `#product-categories-container`**

- [ ] **Step 3: Actualizar `window.globalSearch` en `js/app.js` para que invoque `renderProducts(q)` además de `renderCategorizedDesigns(q)`**

- [ ] **Step 4: Verificar funcionamiento del carrusel, flechas, botón ver más e integración con Studio 2D**

- [ ] **Step 5: Commit de los cambios**

```bash
git add js/app.js index.html
git commit -m "feat: unify catalog section with horizontal categorized gallery pattern"
```
