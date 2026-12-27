# NiagaPilot AI

Autonomous Retail POS, Tax Compliance & Smart Logistics Orchestrator built for Tech League 2026.

## 1. Project Header
- **Project Name:** NiagaPilot AI
- **Category:** Software Development (Tech League 2026)
- **Theme:** Agentic Era: Human-AI Collaboration in the Digital Economy

## 2. Key Features
- **POS & Inventory Management:** Record sales, CSV import, real-time stock deduction.
- **Agentic Restocking:** Automated reorder calculations, vendor comparison, and delivery selection.
- **Human-in-the-Loop Approvals:** Secure server-side gates preventing unauthorized purchases or double-sending.
- **Tax Compliance (PPh Final UMKM):** Automated turnover tracking and simulation e-Billing generation.
- **Simulated External APIs:** Mock endpoints for vendors, couriers, and billing.

## 3. Tech Stack
- **Frontend / Backend:** Next.js (App Router) + TypeScript, Tailwind CSS
- **Database / Auth:** Supabase (PostgreSQL) with Row Level Security (RLS)
- **Deployment:** Vercel

## 4. System Prerequisites
- Node.js 18+ installed
- Supabase account & project

## 5. Environment Variables
Copy `.env.example` to `.env.local` and configure:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-key
```

## 6. Getting Started
1. Clone the repository & install dependencies:
   ```bash
   npm install
   ```
2. Run database migration on Supabase:
   ```bash
   npx supabase db push
   ```
3. Run database seed:
   ```bash
   npx tsx supabase/seed.ts
   ```
4. Start development server:
   ```bash
   npm run dev
   ```

## 7. Usage Example
- **Record Sale (POS):** `POST /api/sales` with `branch_id` and `items`.
- **Receive Goods:** `POST /api/purchase-orders/[id]/receive` to increment stock safely.

## 8. Demo Credentials
- **Owner Account:** demo-owner@niagapilot.ai / demo12345
- **Cashier Account:** demo-cashier@niagapilot.ai / demo12345

## 9. License & Acknowledgments
Built by Team NiagaPilot for Tech League 2026. Powered by Next.js, Supabase, and Gemini.
