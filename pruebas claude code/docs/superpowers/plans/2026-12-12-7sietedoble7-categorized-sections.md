# 7SIETEDOBLE7 Categorized Sections & Layout Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize `index.html` so the **Galería de Diseños** section appears *below* the t-shirt catalog. Instead of filter tabs, render distinct categorical subsections with clean section titles for each theme (*Fútbol*, *Series*, *Cantantes*, *Comiquitas / Anime*, *Urban*). Also update the admin panel (`admin.html` & `js/admin.js`) so uploading a design lets the admin pick its exact category.

**Architecture:** Update `index.html` section order, rewrite `renderDesigns()` in `js/app.js` to group designs by category headings, and verify category selectors in `admin.html`.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript.

## Global Constraints

- **Layout Order:** Hero -> Catalog (Base Shirts) -> Design Showcase Gallery (Categorized Sections) -> 3D Studio -> Manifesto.
- **Organization:** Clean categorical blocks with individual grids.

---

### Task 1: Reorganize Section Order and Categorized Subsections in `index.html` & `js/app.js`

**Files:**
- Modify: `index.html`
- Modify: `js/app.js`
- Test: Verification of layout order and categorical grouping headers.

- [ ] **Step 1: Move `#designs` section below `#catalog` in `index.html` and structure it to render categorical blocks**
- [ ] **Step 2: Update `renderDesigns()` in `js/app.js` to group designs automatically by category headers**
- [ ] **Step 3: Commit layout reorganization**

```bash
git add index.html js/app.js
git commit -m "feat: reorganize section order with designs gallery below catalog and categorical subheadings"
```
