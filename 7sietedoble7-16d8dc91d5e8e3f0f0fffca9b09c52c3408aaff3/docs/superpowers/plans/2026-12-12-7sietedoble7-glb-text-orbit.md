# 7SIETEDOBLE7 GLB Text Mapping & Manual Orbit Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop the automatic idle rotation of the 3D GLB model so it stays fixed unless the user clicks and drags to rotate it, and optimize the canvas texture mapping so custom text is precisely stamped and centered on the chest/back of the shirt model.

**Architecture:** Update `init3DStudioGLB()` in `js/app.js` to remove `loadedGLBModel.rotation.y += 0.0025` (stopping auto-spin) and refine the 512x512 text canvas drawing logic so the custom text appears perfectly framed in the center of the texture map.

**Tech Stack:** Three.js, Canvas 2D API, WebGL.

## Global Constraints

- **Control:** Full manual user control via mouse drag (orbit/rotation).
- **Precision:** Clean, centered text placement on the garment.

---

### Task 1: Stop Auto-Spin & Optimize Text Stamping in `js/app.js`

**Files:**
- Modify: `js/app.js`
- Test: Verification that model stays static until dragged, and custom text is perfectly centered on the shirt.

- [ ] **Step 1: Remove auto-rotation in the animate loop and refine canvas 2D text centering in `js/app.js`**
- [ ] **Step 2: Commit updates**

```bash
git add js/app.js
git commit -m "feat: stop auto-spin on 3D GLB model and center text stamping precisely on garment"
```
