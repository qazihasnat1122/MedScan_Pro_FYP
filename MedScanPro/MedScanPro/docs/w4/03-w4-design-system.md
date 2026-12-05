# W4 Admin Design System & Component Library

**Project:** MedScan Pro  
**Document:** 03-w4-design-system.md  

---

## 1. Visual Language & Color System

The Central Admin Portal utilizes the established health-tech palette, with high-contrast slate and medical blue accents emphasizing regulatory oversight:

| Token | Hex Value | Administrative Context |
|---|---|---|
| **Primary Market Green** | `#16865B` | Positive verification actions, approve buttons |
| **Dark Green** | `#116B49` | Primary action hover states |
| **Medical Blue** | `#2563EB` | Active admin navigation, secondary action highlights |
| **Background** | `#F4F7F5` | Unified page viewport canvas |
| **White** | `#FFFFFF` | Card backgrounds, table cells, modal dialogs |
| **Charcoal** | `#172321` | High-contrast typography, sidebar authority badges |
| **Secondary Text** | `#64748B` | Metadata, helper descriptions, table headers |
| **Rose / Danger** | `#E11D48` | Rejection actions, emergency recall executions |

---

## 2. Reusable Administrative Components

1. **`Button` (`components/ui/Button.tsx`):**
   - Supports `primary`, `secondary`, `outline`, `danger`, and `ghost` variants.
   - Built-in loading spinners for asynchronous API determinations.
2. **`Card` (`components/ui/Card.tsx`):**
   - Standardized frame with header title, subtitle, action slot, and padded content body.
3. **`Badge` (`components/ui/Badge.tsx`):**
   - Semantic tags for `success` (Approved / Active), `warning` (Pending / Review), `danger` (Recalled / Rejected / High Urgency), and `info` (Advisory).
4. **`Input` (`components/ui/Input.tsx`):**
   - Form controls with error messaging and helper text.
