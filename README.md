# KCK GROUP — Official Software Company Website

**Tagline:** *Innovating Technology, Building Tomorrow.*  
**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Supabase (PostgreSQL, Auth, Storage)

---

## Pages Included

1. **Home** (`/`) — Hero section, animated navy/blue technology background, company overview, **OUR FIRST PROJECT RELEASE** poster section, featured projects, latest releases, and social links.
2. **About Us** (`/about`) — Company overview, mission, vision, services, development team, and engineering standards.
3. **All Projects** (`/projects`) — Filterable catalog across Android Applications, Websites, Mobile Games, AI Projects, Business Software, and Upcoming Projects.
4. **Project Details** (`/projects/:slug`) — Full project brief, highlights, screenshot gallery with lightbox, metadata summary, and Website / APK / GitHub links.
5. **Project Releases** (`/releases`) — Announcement spotlight, Latest vs Upcoming filter, launch posters, version numbers, What's New notes, and download links.
6. **First Project Launch** (`/first-release`) — Dedicated spotlight page for the flagship launch poster (editable anytime from Admin).
7. **Contact Us** (`/contact`) — Validated contact form saving directly to Supabase PostgreSQL `contact_messages`.
8. **Admin Login** (`/admin/login`) — Protected Supabase Auth sign-in verifying membership in `public.admin_users`.
9. **Admin Dashboard** (`/admin`) — Manage projects, upload posters/logos/screenshots to Supabase Storage, manage releases, edit the First Project Launch poster, read/manage contact messages, and edit social links & company settings.

---

## 1. Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` with your Supabase project credentials (**never** expose your `service_role` key in frontend code):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

---

## 2. Supabase Database, RLS & Storage Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard.
3. Paste and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates:
   - Tables: `admin_users`, `projects`, `project_releases`, `site_settings`, `social_links`, `contact_messages`, `team_members`
   - Row Level Security (RLS) policies on every table
   - Storage bucket `kck-media` (public read, admin-only write/delete)
   - Starter seed rows for settings, social links, and team members
4. Create your admin account under **Authentication → Users → Add User**.
5. Copy that user's **UUID** and run in SQL Editor:

```sql
INSERT INTO public.admin_users (user_id, email, role)
SELECT id, lower(email), 'super_admin'
FROM auth.users
WHERE lower(email) = 'sksariful357@gmail.com'
ON CONFLICT (user_id) DO NOTHING;
```

6. Enable **Google OAuth** & **Gmail Verification** in Supabase:
   - Go to **Authentication → Providers → Email** and turn on **Confirm email**.
   - Go to **Authentication → Providers → Google**, enable it, and add your Google Cloud OAuth Client ID and Client Secret (authorized redirect URI shown by Supabase: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`).
   - Go to **Authentication → URL Configuration** and add your site URLs (`/`, `/admin`, `/reset-password`) to **Redirect URLs**.
7. Visit `/` on the website to sign in or sign up publicly using **Continue with Google**, **Email & Password**, or **Forgot password?**. Verified `sksariful357@gmail.com` (registered in `public.admin_users`) can open the protected **Admin Portal** at `/admin`.

---

## 3. GitHub Pages Deployment (Automated with GitHub Actions)

Repository: `https://github.com/Sarifulskbaborsk/KCK-GROUP`  
Branch: `main`  
Expected Live URL: `https://sarifulskbaborsk.github.io/KCK-GROUP/`

### Steps to Enable Deployment
1. Push this project to the `main` branch of `Sarifulskbaborsk/KCK-GROUP`.
2. In your GitHub repository, go to **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_SUPABASE_URL` → `https://YOUR_PROJECT_REF.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` → your public **Publishable / Anon** key *(never use a secret or `service_role` key)*
4. Trigger deployment by pushing to `main` (or running the **Deploy KCK GROUP to GitHub Pages** workflow manually from the **Actions** tab).
5. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to `https://sarifulskbaborsk.github.io/KCK-GROUP/`
   - Add `https://sarifulskbaborsk.github.io/KCK-GROUP/` , `https://sarifulskbaborsk.github.io/KCK-GROUP/admin`, and `https://sarifulskbaborsk.github.io/KCK-GROUP/reset-password` to **Redirect URLs**.

### Build Details
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Base path:** controlled by `VITE_BASE_PATH` (automatically set to `/KCK-GROUP/` by `.github/workflows/deploy.yml`, defaulting to `/` locally).
- **SPA refresh & 404 fix:** GitHub Actions copies `dist/index.html` to `dist/404.html` during workflow build; `public/` intentionally omits `_redirects` and `404.html` so Cloudflare Pages native SPA fallback works without redirect loops.

---

## 4. Netlify Deployment (`netlify.toml`)

Repository: `https://github.com/Sarifulskbaborsk/KCK-GROUP`  
Production Branch: `main`

1. Sign in at [app.netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project**.
2. Choose **GitHub** and select **`Sarifulskbaborsk/KCK-GROUP`**.
3. Netlify automatically detects `netlify.toml`:
   - **Branch to deploy:** `main`
   - **Build command:** `npm run lint && npm run build`
   - **Publish directory:** `dist`
   - **Base path:** `VITE_BASE_PATH=/`
   - **Node version:** `22`
4. Open **Site configuration → Environment variables** and add:
   - `VITE_SUPABASE_URL` → `https://YOUR_PROJECT_REF.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` → your public **Publishable / Anon** key *(never use a secret or `service_role` key)*
5. Click **Deploy site**. Netlify assigns a free `https://<site-name>.netlify.app` subdomain and automatically redeploys on every push to `main`.
6. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to `https://<your-site>.netlify.app/`
   - Add `https://<your-site>.netlify.app/`, `https://<your-site>.netlify.app/admin`, and `https://<your-site>.netlify.app/reset-password` to **Redirect URLs**.

---

## 5. Cloudflare Pages Deployment

Repository: `https://github.com/Sarifulskbaborsk/KCK-GROUP`  
Production Branch: `main`

1. In **Cloudflare Dashboard → Workers & Pages**, open your project connected to GitHub `main`.
2. Verify **Settings → Builds & deployments**:
   - **Framework preset:** Vite (or None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** `22` (via `NODE_VERSION=22` environment variable if needed)
3. Verify **Settings → Environment variables (Production)**:
   - `VITE_SUPABASE_URL` → `https://YOUR_PROJECT_REF.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` → your public **Publishable / Anon** key *(never use `service_role` or `sb_secret_`)*
   - `VITE_BASE_PATH` → `/`
4. Ensure there are NO `public/_redirects` or `public/404.html` files — Cloudflare Pages uses native SPA fallback automatically.
5. Push the latest code to GitHub `main`, then trigger **Retry deployment** (with build cache cleared if needed).
6. In **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, add:
   - `https://<your-project>.pages.dev/`
   - `https://<your-project>.pages.dev/admin`
   - `https://<your-project>.pages.dev/reset-password`

---

## Security Notes

- Uses **Supabase Auth + Row Level Security (RLS)** exclusively (no Firebase anywhere).
- Only the public **anon key** is read in client code; no `service_role` key is ever referenced or exposed.
- Public visitors can view only published projects/releases and submit contact messages (`INSERT` only); they cannot read, modify, or delete messages or admin-managed content.
- All dynamic website, APK, GitHub, and social URLs are validated to block unsafe URI schemes (`javascript:`, `data:`).
- Image uploads validate MIME type (`JPG`, `PNG`, `WebP`, `SVG`) and size (`≤ 10 MB`).
