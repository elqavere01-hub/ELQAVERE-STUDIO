# ELQAVERE Digital Studio

> *Crafting Thoughtful Digital Experiences.*

Official website, service catalog, concept portfolio, multi-step project order system, WhatsApp admin integration (`082133921190` / `6282133921190`), and role-based Supabase Admin Dashboard (`/#/admin`) for **ELQAVERE Digital Studio**.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts
- **Routing:** `HashRouter` (compatible with GitHub Pages static hosting)
- **Backend / Database:** Supabase (PostgreSQL, Auth, Storage, Row-Level Security)
- **Animations:** Lightweight compositor-only CSS transitions + `IntersectionObserver` (`prefers-reduced-motion` compliant)

## Local Development

```bash
npm install
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (optional for public preview)
npm run dev
```

Build for production:

```bash
npm run build
```

Output is generated in `./dist` using relative asset paths (`base: './'`) for GitHub Pages compatibility.

## Supabase Backend Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the scripts in this exact order:
   1. `supabase/schema.sql` (creates all 12 tables, indexes, constraints, and `updated_at` triggers)
   2. `supabase/policies.sql` (enables strict RLS, role checks, and restricted storage buckets)
   3. `supabase/seed.sql` (optional initial public settings, pricing frameworks, and FAQs)
3. Copy your **Project URL** and **anon public key** from **Settings → API** into `.env.local`:
   ```env
   VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
   VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
   ```
   > **Security note:** Never place your `service_role` key in frontend code or GitHub Pages variables.

## Creating the First Super Admin

1. Go to **Supabase → Authentication → Users → Add User** and create your admin account with email & password.
2. Copy the newly created user's `UID`.
3. Run the following query in the **SQL Editor**:
   ```sql
   insert into public.profiles (id, email, full_name, role, is_active)
   values (
     'PASTE_USER_UUID_HERE',
     'your-admin@domain.com',
     'Studio Owner',
     'super_admin',
     true
   );
   ```
4. Visit `/#/admin` and sign in.

## Role Permissions

| Role | Access |
| :--- | :--- |
| `super_admin` | Full access including Role Management |
| `admin` | Overview, Leads, Clients, Projects, Portfolio, Services, Pricing, Testimonials, FAQs, Settings, Activity Logs |
| `marketing` | Overview, Leads, Clients, Projects (read), Portfolio, Testimonials, FAQs |
| `developer` | Overview, Projects, Portfolio |

## GitHub Pages Deployment

1. Push the repository to GitHub on branch `main`.
2. In GitHub repository settings, go to **Settings → Pages** and select **GitHub Actions** as the source.
3. Under **Settings → Secrets and variables → Actions → Secrets**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Push to `main` (or run the workflow manually from **Actions**). `.github/workflows/deploy.yml` builds `./dist` and publishes it automatically.

## Transparency & Security Notes

- No hardcoded admin passwords or secrets exist in source code.
- Without Supabase configured, the Admin Dashboard clearly requests configuration and never fabricates metrics or saved records.
- Project orders still generate a unique request ID and open the formatted WhatsApp brief directly to `ADMIN ELQAVERE DIGITAL STUDIO` (`6282133921190`).
- All non-client portfolio items are explicitly labeled as **Concept Project** or **Demo Project**.
