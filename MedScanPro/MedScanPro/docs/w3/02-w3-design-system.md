# W3 Company Portal Design System

**Project:** MedScan Pro  
**Document:** 02-w3-design-system.md  
**Visual Language:** Clinical Healthcare SaaS  

---

## 1. Colour System

| Token | Hex | Usage |
|---|---|---|
| **Market Green** | `#16865B` | Primary action buttons, active navigation indicators, success badges |
| **Dark Green** | `#116B49` | Primary button hover states, header emphasis, brand logos |
| **Light Green** | `#DCEDE5` | Success badge backgrounds, active pill highlights |
| **Medical Blue** | `#2563EB` | Secondary interactive actions, information callouts, links |
| **Light Blue** | `#E8F0FE` | Info banners, medical tag backgrounds |
| **Background** | `#F4F7F5` | Main viewport and layout canvas background |
| **White** | `#FFFFFF` | Sidebar, top header bar, content cards, modal backdrops |
| **Charcoal** | `#172321` | Headings, high-contrast typography, primary icons |
| **Secondary Text** | `#64748B` | Subheadings, metadata labels, helper text |
| **Border** | `#E2E8F0` | Subtle hairline dividers, table cell lines, card frames |

---

## 2. Layout Structure & Responsive Shell

- **Desktop (>= 1024px):** Fixed left navigation rail (width: 260px) in white with subtle right border (`#E2E8F0`). Top identity and action bar (height: 64px) with breadcrumbs, company status badge, and user dropdown.
- **Mobile (< 1024px):** Collapsible off-canvas slide-out navigation with high accessibility contrast and bottom-sheet or full-width modal dialogs.
- **Container Sizing:** Max width standard 1280px (`max-w-7xl`) centered with responsive padding (`px-4 sm:px-6 lg:px-8`).

---

## 3. Component Hierarchy

1. **Buttons:**
   - *Primary:* `bg-marketGreen text-white hover:bg-marketGreen-dark rounded-lg font-medium shadow-sm`
   - *Secondary:* `bg-medicalBlue-light text-medicalBlue hover:bg-blue-100 rounded-lg font-medium`
   - *Outline:* `border border-portalBorder text-charcoal hover:bg-slate-100 rounded-lg font-medium`
   - *Danger:* `bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium`
2. **Badges:**
   - *Approved / Active:* `bg-marketGreen-light text-marketGreen-dark border border-marketGreen/20`
   - *Pending / Review:* `bg-amber-50 text-amber-800 border border-amber-200`
   - *Rejected / Recalled:* `bg-rose-50 text-rose-800 border border-rose-200`
   - *Suspended:* `bg-slate-100 text-slate-800 border border-slate-300`
3. **Data Tables:**
   - Subtle headers with uppercase tracking (`text-xs font-semibold text-secondaryText uppercase tracking-wider`).
   - Clean horizontal divider rows with hover state (`hover:bg-slate-50/80 transition-colors`).
   - Responsive horizontal overflow containers.
4. **Form Controls:**
   - Rounded 8px inputs with subtle border and green focus rings (`focus:ring-2 focus:ring-marketGreen focus:border-marketGreen`).

