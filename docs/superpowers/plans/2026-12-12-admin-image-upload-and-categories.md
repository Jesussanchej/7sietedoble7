# Admin Image File Upload & Dynamic Category Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable image file selection directly from the computer (via `<input type="file" accept="image/*">` and `FileReader` to Base64) in the admin dashboard, and add dynamic category management (allowing admins to add new design categories directly from the admin dashboard).

**Architecture:** 
1. Update `admin.html` design form to support file upload or URL input, plus a dedicated section/form for adding new categories.
2. Update `store.js` to persist active categories in localStorage (`s7_categories_v1`).
3. Update `admin.js` to handle file reading (`FileReader`), category saving, and refreshing category dropdowns across both admin and storefront.

**Tech Stack:** JavaScript (FileReader API), HTML5, CSS.

**Spec:** Local file upload and dynamic category creation in admin dashboard.

## Global Constraints

- Support both file selection and URL paste for images.
- Categories must persist in localStorage and update dropdowns dynamically.

---

### Task 1: Add Dynamic Categories Store and LocalStorage Persistence

**Files:**
- Modify: `js/store.js`

**Interfaces:**
- Consumes: `getCategories()`, `saveCategory(name)`
- Produces: Persistent category list in localStorage.

- [ ] **Step 1: Add category storage methods in `store.js`**
- [ ] **Step 2: Verify category persistence**

### Task 2: Update Admin Dashboard HTML & JS for File Upload & New Categories

**Files:**
- Modify: `admin.html`, `js/admin.js`, `js/app.js`

**Interfaces:**
- Consumes: Category store and file input
- Produces: File picker with instant preview, base64 conversion, and category creator form.

- [ ] **Step 1: Update `admin.html` to add file input for images and category creation form**
- [ ] **Step 2: Update `js/admin.js` to process `FileReader` base64 upload and handle category creation**
- [ ] **Step 3: Update `js/app.js` to load dynamic categories in storefront**
