# 7SIETEDOBLE7 GLB 3D Model Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the uploaded 65MB `.glb` 3D t-shirt model (`6db7ec134813960aed17ff0ccd5d399f.glb`) into Three.js inside `index.html` and `js/app.js` using `GLTFLoader`, with smooth mouse orbit controls, lighting, color switching, and a loading indicator.

**Architecture:** Include Three.js `GLTFLoader` addon CDN in `index.html`, load the `.glb` model asynchronously in `js/app.js`, center and scale it to fit the canvas, apply studio materials and color toggles, and handle mouse drag rotation.

**Tech Stack:** Three.js, GLTFLoader, WebGL.

## Global Constraints

- **Performance:** Handle loading state gracefully since the `.glb` file is large (~65MB).
- **Interactivity:** Maintain smooth mouse orbit rotation and color switching.

---

### Task 1: Include GLTFLoader CDN in `index.html`

**Files:**
- Modify: `index.html`
- Test: Verification of GLTFLoader script loading.

- [ ] **Step 1: Add `GLTFLoader.js` CDN script to `index.html` right after Three.js**
- [ ] **Step 2: Commit HTML update**

```bash
git add index.html
git commit -m "feat: add Three.js GLTFLoader CDN script to index.html"
```

---

### Task 2: Implement GLB Model Loading & Scene Integration in `js/app.js`

**Files:**
- Modify: `js/app.js`
- Test: Verification of model loading, centering, scaling, lighting, and color switching.

- [ ] **Step 1: Update `init3DStudio()` in `js/app.js` to load `6db7ec134813960aed17ff0ccd5d399f.glb` using `GLTFLoader`, with a loading message, auto-centering, material coloring, and mouse orbit rotation**
- [ ] **Step 2: Commit GLB loader integration**

```bash
git add js/app.js
git commit -m "feat: integrate GLB 3D shirt model loader with GLTFLoader and color toggle in app.js"
```
