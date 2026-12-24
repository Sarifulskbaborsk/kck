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
WHERE lower(email) = 'sksariful35724@gmail.com'
ON CONFLICT (user_id) DO NOTHING;
```

6. Enable **Google OAuth** & **Gmail Verification** in Supabase:
   - Go to **Authentication → Providers → Email** and turn on **Confirm email**.
   - Go to **Authentication → Providers → Google**, enable it, and add your Google Cloud OAuth Client ID and Client Secret (authorized redirect URI shown by Supabase: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`).
   - Go to **Authentication → URL Configuration** and add your site URL + `/admin/login` to **Redirect URLs**.
7. Visit `/admin/login` on the website and sign in using **Continue with Google**, a **Gmail Verification Link**, or your verified email and password.

---

## 3. GitHub & Static Hosting Deployment

### Build Command & Output
- **Build command:** `npm run build`
- **Output directory:** `dist`

### Deploy via GitHub + Vercel or Netlify
1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial KCK GROUP website"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/kck-group-website.git
   git push -u origin main
   ```
2. Import the GitHub repository into **Vercel**, **Netlify**, or **Cloudflare Pages**.
3. Configure environment variables in the host's dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. `public/_redirects` is included for SPA route refreshes on Netlify/Cloudflare Pages. For Vercel, add a `vercel.json` rewrite from `/(.*)` to `/index.html`.
5. In Supabase **Authentication → URL Configuration**, add your deployed domain to **Site URL** and **Redirect URLs**.

---

## Security Notes

- Uses **Supabase Auth + Row Level Security (RLS)** exclusively (no Firebase anywhere).
- Only the public **anon key** is read in client code; no `service_role` key is ever referenced or exposed.
- Public visitors can view only published projects/releases and submit contact messages (`INSERT` only); they cannot read, modify, or delete messages or admin-managed content.
- All dynamic website, APK, GitHub, and social URLs are validated to block unsafe URI schemes (`javascript:`, `data:`).
- Image uploads validate MIME type (`JPG`, `PNG`, `WebP`, `SVG`) and size (`≤ 10 MB`).
