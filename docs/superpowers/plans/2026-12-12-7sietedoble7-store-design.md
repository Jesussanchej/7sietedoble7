# 7SIETEDOBLE7 Online Store & Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a hyper-modern, cinematic e-commerce frontend for **7SIETEDOBLE7** specializing in custom oversized shirts with a high-contrast black-and-white aesthetic, immersive scrolling effects, dynamic product catalog, customizer preview, interactive shopping cart, and a dedicated admin dashboard (`admin.html`) with persistent storage (`localStorage`) for managing and uploading new clothing models.

**Architecture:** A static multi-page architecture (`index.html` for customer storefront and `admin.html` for store administration) powered by vanilla modern JavaScript (ES6+ modules), CSS3 with custom properties, CSS Grid/Flexbox, smooth scroll animations (Intersection Observer / custom scroll physics), and `localStorage` as the shared reactive database between admin uploads and storefront display.

**Tech Stack:** HTML5, CSS3 (Advanced custom styling, backdrop filters, CSS variables, keyframe cinematic animations), Vanilla JavaScript (DOM manipulation, Event handling, localStorage sync, custom canvas/preview interactions).

**Spec:** Initial user prompt request for 7SIETEDOBLE7 modern cinematic oversized shirt store with admin upload panel.

## Global Constraints

- **Color Palette:** Pure monochromatic black (`#000000` / `#0a0a0a`), pristine white (`#ffffff` / `#f4f4f4`), and striking grayscale photographic imagery.
- **Typography:** Bold, modern geometric sans-serif headings with high-end editorial feel, monospace accents for prices and metadata.
- **Storage:** Client-side persistence via `localStorage` allowing admin modifications to instantly reflect on the customer storefront.
- **Responsiveness:** Fully adaptive layout from mobile screens to ultra-wide cinematic displays.

## Review Focus

1. **Admin Panel Security / Usability:** Ensuring simple password protection or clear session state, robust validation on product creation (title, price, image URL/upload, sizes, description), and clear feedback on success/deletion.
2. **Dynamic Store Synchronization:** Verifying that products added or deleted in `admin.html` instantly update the product grid in `index.html` without requiring hardcoded fallbacks if items exist.
3. **Cinematic Scrolling & UX:** Smooth fade-in, parallax effects, interactive sizing guide, customizer tool for personalized oversized shirts, and fully functional cart checkout drawer.
4. **Data Fallback:** Graceful handling when `localStorage` is empty by seeding initial flagship oversized shirt models.
5. **Accessibility & Contrast:** Ensuring high contrast black/white text hierarchy and legible interactive states.

---

### Task 1: Project Scaffolding & Shared Styles (`style.css`)

**Files:**
- Create: `style.css`
- Test: Manual visual inspection of typography, CSS variables, and layout base.

**Interfaces:**
- Consumes: None (Root stylesheet)
- Produces: CSS variables (`--bg`, `--text`, `--accent`, `--border`, etc.), global reset, smooth scrolling behavior, and base cinematic typography.

- [ ] **Step 1: Create `style.css` with core design system variables and cinematic reset**

```css
:root {
  --bg: #050505;
  --bg-surface: #111111;
  --text: #f5f5f7;
  --text-muted: #888888;
  --accent: #ffffff;
  --border: #222222;
  --border-hover: #ffffff;
  --font-heading: 'Syne', -apple-system, sans-serif;
  --font-sans: 'Inter', -apple-system, sans-serif;
  --transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 2: Add cinematic utility classes and scroll animations in `style.css`**

Add keyframe animations for fade-up, marquee ticker, and glassmorphism headers.

- [ ] **Step 3: Commit initial styling base**

```bash
git add style.css
git commit -m "feat: add global cinematic stylesheet for 7SIETEDOBLE7"
```

---

### Task 2: Data Service & Default Products (`js/store.js`)

**Files:**
- Create: `js/store.js`
- Test: Verification of localStorage initialization and product CRUD operations.

**Interfaces:**
- Consumes: `localStorage`
- Produces: `getProducts()`, `saveProduct(product)`, `deleteProduct(id)`, `getCart()`, `saveCart(cart)`, seeding default flagship oversized shirts.

- [ ] **Step 1: Write `js/store.js` with default initial products and storage handlers**

```javascript
const STORAGE_KEY = 's7_products_v1';
const CART_KEY = 's7_cart_v1';

const DEFAULT_PRODUCTS = [
  {
    id: 's7-01',
    name: 'VOID OVERSIZED TEE V1',
    price: 68.00,
    category: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
    description: 'Heavyweight 280GSM organic cotton. Boxy cut with dropped shoulders and raw hem detailing.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-02',
    name: 'ECLIPSE HEAVY HOODIE',
    price: 145.00,
    category: 'Hoodies',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1000&auto=format&fit=crop',
    description: 'Custom milled French terry. Double-layered oversized hood with minimal branded metal hardware.',
    sizes: ['M', 'L', 'XL'],
    featured: true
  },
  {
    id: 's7-03',
    name: 'MONOLITH OVERSIZED SHIRT',
    price: 95.00,
    category: 'Shirts',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop',
    description: 'Structured Japanese twill oversized button-down with elongated back hem and clean placket.',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  }
];

export function getProducts() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  return JSON.parse(data);
}

export function saveProduct(product) {
  const products = getProducts();
  products.unshift(product);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

export function deleteProduct(id) {
  let products = getProducts();
  products = products.filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}
```

- [ ] **Step 2: Commit `js/store.js`**

```bash
git add js/store.js
git commit -m "feat: add persistent product store service with default items"
```

---

### Task 3: Customer Storefront (`index.html` & `js/app.js`)

**Files:**
- Create: `index.html`
- Create: `js/app.js`
- Test: Visual verification of cinematic hero banner, product grid rendering from `store.js`, cart drawer interaction, and customizer studio.

**Interfaces:**
- Consumes: `js/store.js`
- Produces: Fully interactive store interface with cinematic scrolling, catalog filtering, interactive cart, and customizer preview.

- [ ] **Step 1: Create `index.html` with cinematic layout, hero banner, marquee, product grid, customizer section, and cart drawer**
- [ ] **Step 2: Implement `js/app.js` to handle dynamic rendering, scroll animations, cart state, and customizer interactivity**
- [ ] **Step 3: Commit storefront implementation**

```bash
git add index.html js/app.js
git commit -m "feat: add cinematic customer storefront with dynamic catalog and customizer"
```

---

### Task 4: Administrator Management Panel (`admin.html` & `js/admin.js`)

**Files:**
- Create: `admin.html`
- Create: `js/admin.js`
- Test: Verification of product upload form, admin preview, product table management, and instant sync with storefront.

**Interfaces:**
- Consumes: `js/store.js`
- Produces: Admin dashboard for adding new models, deleting items, and viewing inventory analytics.

- [ ] **Step 1: Create `admin.html` with professional dark UI dashboard and product creation form**
- [ ] **Step 2: Implement `js/admin.js` to handle form submission, image URL handling, instant list re-rendering, and deletion**
- [ ] **Step 3: Commit admin panel**

```bash
git add admin.html js/admin.js
git commit -m "feat: add admin dashboard for uploading and managing clothing models"
```

---

### Task 5: Final Polish & Verification

**Files:**
- Review all created files (`index.html`, `admin.html`, `style.css`, `js/store.js`, `js/app.js`, `js/admin.js`)
- Test: End-to-end user journey test (browse store -> customize shirt -> add to cart -> open admin panel -> add new oversized shirt model -> verify model appears live on storefront).

- [ ] **Step 1: Perform complete integration check and clean up any console warnings**
- [ ] **Step 2: Final commit**

```bash
git add .
git commit -m "chore: finalize 7SIETEDOBLE7 storefront and admin suite"
```
