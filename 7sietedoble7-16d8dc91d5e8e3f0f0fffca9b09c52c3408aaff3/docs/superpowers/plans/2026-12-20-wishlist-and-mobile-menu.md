# Wishlist and Mobile Menu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a heart button to every design card in the store/gallery that saves the design to user favorites (wishlist), updates counter badges in real time, and opens the wishlist drawer to send favorites via WhatsApp. Also create a sleek mobile dropdown menu holding the WhatsApp, Instagram, and Favorites buttons.

**Architecture:** We will add CSS styling for wishlist heart buttons (active/inactive states) and mobile menu dropdown toggles. In `js/app.js`, we will implement wishlist state management (using localStorage and reactive DOM updates) and mobile menu toggle behavior. In `index.html`, we will insert the mobile dropdown menu structure and wishlist action triggers on the design cards.

**Tech Stack:** Vanilla JavaScript (ES Modules), HTML5, CSS3, Lucide Icons.

**Spec:** User request: "quiero que a este proyecto de la tienda me le implimentes que cada tarjeta tenga un corazon que al darle guarde el diseno en el favorto de la persona vale ademas de eso en celular crear un menu desplegable donde se guarde el boton de whatsapp instagra y el de favoritos"

## Global Constraints
- Pure client-side persistence with `localStorage`.
- Fully responsive design matching the dark minimalist aesthetics of 7SIETEDOBLE7.
- Spanish language for all UI elements and messages.

## Review Focus
1. State synchronization between different sections and wishlist drawer.
2. Mobile menu accessibility and smooth toggling animation.
3. Proper handling of heart toggle state on dynamic design cards.

---

### Task 1: Wishlist State and UI in `js/app.js` and `style.css`

**Files:**
- Modify: `c:\Users\Usuario\Documents\pruebas claude code\js\app.js`
- Modify: `c:\Users\Usuario\Documents\pruebas claude code\style.css`

**Interfaces:**
- Consumes: Design items (`d.id`, `d.name`, `d.image`, `d.category`)
- Produces: `window.toggleWishlist(id)`, `window.toggleWishlistDrawer()`, `window.sendWishlistToWhatsApp()`

- [ ] **Step 1: Add wishlist functions and event handlers in `js/app.js`**
- [ ] **Step 2: Add CSS rules for heart button overlay on `.design-card` and `.product-card` in `style.css`**
- [ ] **Step 3: Update `renderCategorizedDesigns` and `renderProducts` to include the heart button**
- [ ] **Step 4: Verify wishlist count badges and drawer rendering**

### Task 2: Mobile Dropdown Menu in `index.html` and `style.css`

**Files:**
- Modify: `c:\Users\Usuario\Documents\pruebas claude code\index.html`
- Modify: `c:\Users\Usuario\Documents\pruebas claude code\style.css`

**Interfaces:**
- Consumes: Mobile navigation header structure
- Produces: `window.toggleMobileMenu()` and collapsible dropdown menu for WhatsApp, Instagram, and Favorites

- [ ] **Step 1: Add mobile dropdown menu HTML structure in `index.html`**
- [ ] **Step 2: Add styles for `.mobile-menu-dropdown` and hamburger toggle button in `style.css`**
- [ ] **Step 3: Test responsiveness and menu functionality on mobile width**
- [ ] **Step 4: Commit changes with Co-Authored-By attribution**
