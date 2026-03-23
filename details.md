# System Details: RealNext / Synditech Platform

This document provides a comprehensive overview of the application's architecture, navigation, features, multi-tenancy logic, and access controls.

## 1. System Architecture & Multi-Tenancy

### Core Technology Stack
- **Frontend**: Next.js (React), Tailwind CSS, Framer Motion (Animations), Heroicons.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB with Mongoose ODM.
- **Authentication**: JWT (JSON Web Tokens) with cross-domain support.
- **Real-time**: Socket.io (for Shared Inbox/Live Chat).

### Core Tenancy Logic
The platform follows a **Multi-Tenant SaaS Architecture** using a shared database with logical isolation.
- **Tenancy Level**: Per-Client Isolation. Each client (organization) has its own data scope.
- **Identification**: Tenants are identified by a `client_id` (or `tenant_id`) stored in the JWT token.
- **Isolation Mechanism**: 
  - Backend controllers filter queries based on `req.client_id`.
  - Service layers (like `waService`) fetch credentials specific to the `clientId`.
  - Fallback: Global/Master credentials are only used for the "Master Client" (Super Admin) or specifically permitted global services.

### Subscription & Feature Flags
Access is controlled via a combination of Plans and granular Feature Flags:
- **Plans**: Defined by the Super Admin, including specific enabled features and limits.
- **Features**: Coded modules (e.g., `wa_marketing`, `lms`, `inventory`).
- **Overrides**: Individual clients can have specific features enabled/disabled regardless of their plan via the `Client.settings.features` object.

---

## 2. Directory Structure (Small to Large)

### Backend (`/backend`)
- `/config`: System configurations (DB, JWT, Logger, Razorpay).
- `/controllers`: Request handlers and business logic entry points.
- `/middleware`: Auth, Error handling, Activity logging, File uploads.
- `/models`: Mongoose schemas for all entities (Users, Clients, Leads, etc.).
- `/routes`: API endpoint definitions mapped to controllers.
- `/services`: Third-party integrations (WhatsApp, Razorpay, SMTP, OTP).
- `/utils`: Helper functions (Validators, Formatters).

### Frontend (`/frontend`)
- `/components`: Reusable UI elements and complex feature components.
  - `/ui`: Atomic components (Buttons, Inputs, Cards).
  - `/wa-marketing`: Specialized components like Flow Builder, Chat Inbox.
- `/contexts`: React Context API for global state (Auth).
- `/pages`: Next.js file-based routing system.
- `/public`: Static assets (images, fonts, SVG noise textures).
- `/styles`: Global CSS and Tailwind configurations.
- `/utils`: API wrappers, navigation maps, date formatters.

---

## 3. User Roles & Access Levels

### Account Types
1.  **Super Admin (Master)**
    - Full access to all system-wide data.
    - Can manage Clients, Plans, Global Settings, and Analytics.
    - Accesses `/admin/*` routes.
2.  **Client Admin (Organization Owner)**
    - Full access within their own organization.
    - Can manage organization team members, billing, and settings.
3.  **Team Member (Employee)**
    - Restricted access based on assigned roles and specific feature assignments.
    - Restricted via `assigned_features` and `assigned_modules`.

---

## 5. External Service Integrations

### WhatsApp Business API (WFB)
- **Functions**: Managing contacts, templates, broadcasting campaigns, and handling real-time messages.
- **Logic**: Uses a centralized internal API to sync data between the local DB and the WFB backend.
- **Tenant Isolation**: Non-Master clients must provide their own `WA_EMAIL` and `WA_PASSWORD` in their organization settings.

### Razorpay (Payments)
- **Functions**: Subscription billing, plan upgrades, and invoice generation.
- **Mock Mode**: Can be toggled for testing without real transactions.

### Email & OTP Services
- **SMTP**: Used for system notifications, welcome emails, and password resets.
- **OTP**: Multi-layered verification for account security and phone number validation.

---

## 6. Navigation & Menus

### Client Dashboard (`USER_NAVIGATION`)
| Menu | Sub-menu | Path | Feature Code | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | - | `/dashboard` | - | High-level overview metrics |
| **LMS** | Leads | `/lms/leads` | `lms` | Lead management & tracking |
| | Follow-Ups | `/lms/followups` | `lms` | Scheduled interaction tracking |
| | Lead Center | `/lms/lead-center` | `lms` | Advanced lead management UI |
| | Network | `/network` | - | B2B networking / Connections |
| **WA Marketing** | Audience & Contacts | `/wa-marketing/contacts` | `wa_marketing` | WhatsApp contact management |
| | Shared Inbox | `/wa-marketing/live-chat` | `wa_marketing` | Real-time chat with customers |
| | Campaigns | `/wa-marketing/campaigns` | `wa_marketing` | Bulk messaging & broadcasting |
| | Flows | `/wa-marketing/flows` | `wa_marketing` | Automation builder for messages |
| | AI Bots | `/wa-marketing/ai-bots` | `wa_marketing` | Specialized AI chat assistants |
| | Templates | `/wa-marketing/templates` | `wa_marketing` | WABA Message templates |
| | Knowledge Base | `/wa-marketing/knowledge-base`| `wa_marketing` | Document repository for AI bots |
| | Settings | `/wa-marketing/settings` | `wa_marketing` | WA Cloud API configuration |
| **Inventory** | Catalog | `/inventory` | `inventory` | Product/Property management |
| **Drip Matrix** | - | `/drip-sequences` | - | Automated sequential messaging |
| **Analytics** | - | `/analytics` | - | Detailed reports and charts |
| **Team** | Members | `/team` | - | User management in organization |
| | Roles | `/team/roles` | - | Custom role definitions |
| **Payments** | - | `/payments` | - | Billing and transaction history |
| **Settings** | - | `/settings` | - | General account configuration |

### Admin Panel (`ADMIN_NAVIGATION`)
| Menu | Path | Purpose |
| :--- | :--- | :--- |
| **Overview** | `/admin` | Global system heartbeat |
| **Clients** | `/admin/clients` | Master tenant management |
| **Plans** | `/admin/plans` | Subscription tier definitions |
| **Partners** | `/admin/partners` | White-label & Reseller management |
| **Analytics** | `/admin/analytics` | System-wide performance metrics |
| **Team** | `/admin/team` | Internal staff management |
| **Settings** | `/admin/settings` | Global system configurations |

---

## 4. Key Components & Logic

### Common UI Components (`/frontend/components/ui`)
- `Card.js`: Standard container for layout blocks.
- `Button.js`: Multi-variant button system (primary, secondary, ghost).
- `Badge.js`: Status indicators (e.g., Active, Pending).
- `StatCard.js`: Used for dashboard KPIs.
- `Dialog.js`: Modal implementation for forms and confirmations.

### Shared Logic & Middleware
- **Auth Middleware (`backend/middleware/auth.js`)**: 
  - Validates JWT.
  - Interrogates `Subscription` and `PlanFeature` to build `req.features`.
  - Filters access based on `assigned_modules`.
- **WA Service (`backend/services/waService.js`)**: 
  - Manages WhatsApp Business API tokens.
  - Handles multi-tenant credential retrieval.
  - Interfaces with external WA backends.
- **API Interceptor (`frontend/utils/api.js`)**: 
  - Injects Bearer tokens.
  - Handles global error notifications via `react-hot-toast`.

---

## 8. Tenancy-Based Limitations

| Aspect | Limitation Logic |
| :--- | :--- |
| **Data Visibility** | Queries always include `{ client_id: req.client_id }`. |
| **Module Access** | Entire routes/sections hidden if `req.features[module]` is false. |
| **Resource Limits** | (e.g., Max Contacts) Stored in `req.plan.limits` and enforced during creation. |
| **Credential Safety**| Standard clients cannot access global `.env` WhatsApp credentials. |
| **White-Labeling** | Driven by `white-label.js` pages and client-specific logo/branding metadata. |

---

## 9. Key Logic Flows

### Onboarding Process
A multi-step AI-augmented flow:
1. `Role Selection`: Identifies the user persona.
2. `Website Scraping`: Uses OpenAI to extract company name and industry from a URL.
3. `Confirmation`: Allows manual correction of AI-extracted data.
4. `Success`: Optimizes the dashboard layout based on the selected role.

### Lead Management (LMS)
- **Lead Center**: A unified dashboard for tracking leads from different sources (Manual, Bulk Upload, Webhooks).
- **Follow-ups**: System-generated alerts based on `FollowUp` model to ensure no lead is missed.

### WA Marketing Automation
- **Flow Builder**: A visual canvas (`ReactFlow`) to design complex automated message sequences.
- **AI Bots**: Integrating `KnowledgeBase` documents with LLMs to provide automated customer support.
