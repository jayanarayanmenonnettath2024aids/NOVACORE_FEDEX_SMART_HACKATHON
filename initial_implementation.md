# Initial Frontend Implementation – DCA Management System
(Frontend-first | Antigravity-driven | Backend-agnostic)

---

## 1. Purpose

This document defines the **frontend structure, pages, components, data contracts, and UX logic**
for the AI-driven DCA Management Platform.

This is a **frontend-first implementation** built using:
- Antigravity (layout, components, animations)
- React (state & routing)
- GSAP / Parallax (selective motion)

All business logic, automation, and AI will be integrated later via backend services.

---

## 2. User Roles (Frozen)

- FedEx Admin
- DCA Manager
- DCA Agent

> Role-based visibility is enforced at UI level using mock permissions.

---

## 3. Global Frontend Rules

- Frontend must behave as if backend already exists
- All data shown must match realistic enterprise data
- Masked vs unmasked data must be respected
- Animations are **informative, not decorative**
- Heavy motion only on Landing page

---

## 4. Page Structure

### 4.1 Landing Page `/`

**Goal:** Storytelling & concept validation

Components:
- Hero section (Problem → Solution)
- Spline 3D visual (System overview / AI flow)
- Parallax sections (Manual → Automated → Intelligent)
- CTA button → Login

Animations:
- GSAP scroll animations
- Frame-based parallax
- Lazy-loaded Spline

---

### 4.2 Login Page `/login`

Components:
- Email / ID input
- Password input
- Role selector (temporary for demo)
- Login button

Logic:
- Mock authentication
- Redirect based on selected role

No heavy animation.

---

## 5. FedEx Admin Portal

### 5.1 Admin Dashboard `/admin/dashboard`

**Purpose:** KPI visibility & control

Components:
- KPI cards:
  - Total cases
  - Completed
  - Pending
  - SLA breached
- Charts:
  - Recovery trend
  - DCA-wise performance
- Filters:
  - Date range
  - DCA
  - Status

Animations:
- Count-up numbers
- Chart load transitions

---

### 5.2 Case Management `/admin/cases`

Components:
- Case table:
  - Case ID
  - Customer Name
  - Amount
  - Status
  - Priority Score
  - Assigned DCA
- Filters & sort
- Row click → Case Detail

---

### 5.3 Case Detail `/admin/case/:id`

Components:
- Case summary
- Status timeline (Open → In Progress → Closed)
- SLA deadline indicator
- Track recorder (activity log)
- Person history (FULL, unmasked)

---

### 5.4 AI Insights `/admin/ai-insights`

Components:
- Recovery probability gauge
- Risk classification badge
- Priority explanation (static text for now)

Purpose:
- Show AI value clearly (even with mock data)

---

### 5.5 Search `/admin/search`

Components:
- Search bar (Name / CustID)
- Ranked results list
- Quick case navigation

---

### 5.6 Audit & Compliance `/admin/audit`

Components:
- Activity logs
- Filters by user / date
- Read-only immutable view

---

## 6. DCA Manager Portal

### 6.1 DCA Dashboard `/dca/dashboard`

Components:
- Assigned cases count
- Completed vs pending
- SLA status
- KPI charts

---

### 6.2 Assigned Cases `/dca/cases`

Components:
- Case list (assigned only)
- Filters
- Status updates

---

### 6.3 Case Detail `/dca/case/:id`

Components:
- Case info
- Status update
- Track recorder
- Person history (MASKED, allocated cases only)

Masked Fields:
- Partial name
- Hidden sensitive identifiers

---

## 7. DCA Agent Portal

### 7.1 My Cases `/agent/cases`

Components:
- Case cards / list
- Priority indicator
- SLA color status

---

### 7.2 Case Update `/agent/case/:id`

Components:
- Status update
- Notes
- Visit / call logs
- Limited person history (masked)

---

## 8. Core UI Components (Antigravity)

Reusable Components:
- KPI Card
- Status Badge
- Timeline
- Chart Container
- Data Table
- Modal
- Filter Panel

Animations:
- Page transitions
- KPI count-up
- Status change animation

---

## 9. Mock Data Contracts (Frontend → Backend)

### Case Object
```json
{
  "caseId": "CASE-001",
  "customerId": "CUST-123",
  "customerName": "Masked / Full",
  "amount": 50000,
  "status": "IN_PROGRESS",
  "slaDeadline": "2026-02-15",
  "priorityScore": 0.78,
  "recoveryProbability": 0.65,
  "assignedDCA": "DCA-07"
}
