# 7SIETEDOBLE7 Categorized Designs Gallery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a dedicated **Design Showcase / Galería de Diseños** section to the storefront (`index.html`) featuring scroll-triggered cinematic card reveals, category filter tabs (Todos, Fútbol, Series, Cantantes, Comiquitas/Anime, Urban), and update the Admin Panel (`admin.html` & `js/admin.js`) and Store service (`js/store.js`) to support uploading and managing categorized artwork designs.

**Architecture:** Extend `js/store.js` with separate or unified design storage (`s7_designs_v1`), add category filter buttons and a dedicated design grid section to `index.html`, add design creation form fields to `admin.html`, and implement filter logic and scroll animations in `js/app.js` and `js/admin.js`.

**Tech Stack:** HTML5, CSS3 Grid/Flexbox, GSAP ScrollTrigger, Vanilla JavaScript.

## Global Constraints

- **Consistency:** Maintain Awwwards-grade monochrome luxury styling, smooth hover scales, and clean category filtering.
- **Persistence:** Full `localStorage` synchronization between admin panel and customer storefront.

---

### Task 1: Update Store Service for Designs (`js/store.js`)

**Files:**
- Modify: `js/store.js`
- Test: Verification of design storage initialization and CRUD methods (`getDesigns()`, `saveDesign()`, `deleteDesign()`).

- [ ] **Step 1: Add default design items and design CRUD functions in `js/store.js`**
- [ ] **Step 2: Commit store update**

```bash
git add js/store.js
git commit -m "feat: add design gallery store service with default categorized artwork"
```

---

### Task 2: Add Design Gallery Section & Filters to `index.html` & `js/app.js`

**Files:**
- Modify: `index.html`
- Modify: `js/app.js`
- Test: Verification of design gallery rendering, category filter tabs, and scroll-triggered reveal.

- [ ] **Step 1: Insert Design Gallery HTML section with category filter buttons into `index.html`**
- [ ] **Step 2: Implement dynamic design gallery rendering and category filtering logic in `js/app.js`**
- [ ] **Step 3: Commit storefront design gallery implementation**

```bash
git add index.html js/app.js
git commit -m "feat: add categorized design showcase gallery with interactive category filters"
```

---

### Task 3: Upgrade Admin Panel for Design Uploads (`admin.html` & `js/admin.js`)

**Files:**
- Modify: `admin.html`
- Modify: `js/admin.js`
- Test: Verification of design creation form (Artwork category selection: Fútbol, Series, Cantantes, Comiquitas, Urban) and inventory management table.

- [ ] **Step 1: Add Design Upload form tab/section and design inventory management table to `admin.html`**
- [ ] **Step 2: Implement design submission and deletion handlers in `js/admin.js`**
- [ ] **Step 3: Commit admin design management upgrade**

```bash
git add admin.html js/admin.js
git commit -m "feat: add design upload and category management to admin dashboard"
```
