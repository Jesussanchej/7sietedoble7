# Horizontal Scrollable Category Rows Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modify the designs gallery category sections so that items within each category are displayed in a horizontal scrolling row (carousel-style), showing up to 20 items per category with navigation arrows (left/right), and a "Ver más" (See more) button / link if the category exceeds 20 items.

**Architecture:** Update `js/app.js` renderCategorizedDesigns function and add CSS rules in `style.css` for horizontal flex/grid scrolling rows, scroll navigation buttons, and category limits.

**Tech Stack:** JavaScript, CSS Flexbox/Grid scrolling, HTML.

**Spec:** Horizontal category scroll rows with 20 items limit and "Ver más" trigger.

## Global Constraints

- Keep existing design card styling and GSAP integration.
- Smooth horizontal scrolling.

## Review Focus

- Verify horizontal scroll containers work correctly on desktop and mobile.
- Ensure items cap at 20 per row with "Ver más" button functioning correctly.

---

### Task 1: Add Horizontal Scroll Container Styles and Carousel Controls

**Files:**
- Modify: `style.css`

**Interfaces:**
- Consumes: Category block markup
- Produces: Horizontal scrollable container CSS classes with hidden scrollbar and smooth navigation buttons.

- [ ] **Step 1: Add CSS for horizontal scrollable category rows and navigation buttons**
- [ ] **Step 2: Verify CSS rules**

### Task 2: Update `renderCategorizedDesigns` in `js/app.js` to Limit 20 Items and Add Scroll/Ver Más UI

**Files:**
- Modify: `js/app.js`

**Interfaces:**
- Consumes: `getDesigns()` data
- Produces: Category render logic with max 20 items per row, horizontal scroll wrapper, arrow buttons, and "Ver más" button if > 20 items.

- [ ] **Step 1: Update `renderCategorizedDesigns` to slice category designs to max 20 items, add horizontal scroll container, left/right scroll buttons, and "Ver más" modal/expansion action if items > 20**
- [ ] **Step 2: Test rendering in browser**
