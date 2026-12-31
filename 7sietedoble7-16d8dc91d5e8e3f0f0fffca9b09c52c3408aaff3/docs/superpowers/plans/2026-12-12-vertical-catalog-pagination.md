# Vertical Catalog Pagination & Load More Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modify the main product catalog section (`#product-grid`) to display vertically in batches of 20 items, with a "Ver más" button at the bottom that loads 20 more items iteratively on each click. Auto-populate dummy products in `store.js` if necessary to test pagination (> 20 items).

**Architecture:** Update `store.js` default products generator (or init code) to ensure we have > 20 products for testing. Update `js/app.js` renderProducts function to track visible count (initially 20) and render a "Ver más productos" button when total products exceed current visible count.

**Tech Stack:** JavaScript, HTML/CSS.

**Spec:** Vertical catalog pagination (20 per batch + load more button).

## Global Constraints

- Keep existing product card styles and GSAP entrance animations.
- Smooth load-more experience.

---

### Task 1: Update `store.js` with > 20 Default Products for Testing Pagination

**Files:**
- Modify: `js/store.js`

**Interfaces:**
- Consumes: `getProducts()`
- Produces: At least 25-30 default products so pagination can be fully demonstrated.

- [ ] **Step 1: Add 25+ default products in `store.js` if total products < 25**
- [ ] **Step 2: Verify products loading**

### Task 2: Update `renderProducts` in `js/app.js` with Batching (20 items) and "Ver más" Button

**Files:**
- Modify: `js/app.js`

**Interfaces:**
- Consumes: Products array
- Produces: Paginated vertical grid rendering with a "Ver más productos" button loading 20 additional items per click.

- [ ] **Step 1: Implement state `productDisplayCount` (initially 20) and render "Ver más" button in `renderProducts`**
- [ ] **Step 2: Test clicking "Ver más productos" and verify new batch loading**
