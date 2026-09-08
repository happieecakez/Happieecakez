# Happiee-Cakez — Production Deployment Guide

This guide provides step-by-step instructions for deploying the **Happiee-Cakez** website to **Vercel** with a **Supabase PostgreSQL & Storage** backend.

---

## 1. System Architecture Overview

```mermaid
flowchart LR
    Customer[Customer / Anonymous Visitor] -->|Browse / Customize| Vercel[Vercel Edge & Serverless Next.js 15]
    Admin[Bakery Owner / Admin] -->|Login / CMS / CRM| Vercel
    Vercel -->|Query / Lead Insert| Supabase[Supabase PostgreSQL + Storage]
    Customer -->|Click Enquire| WhatsApp[WhatsApp Chat: +91 91500 45343]
    Admin -->|1-Click WhatsApp CRM| WhatsApp
```

- **Customer Journey**: 100% anonymous browsing and customization. Zero customer logins, zero checkout passwords, zero stored payment instruments.
- **Conversion Channel**: Direct WhatsApp enquiry targeting `+91 91500 45343`.
- **Admin Control**: Authenticated portal at `/admin/login` for catalogue, category, offers, media, and homepage CMS management.

---

## 2. Supabase Production Project Setup

### Step 2.1: Create a Supabase Project
1. Log in to [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **"New Project"**.
3. Choose your organization, set the project name (e.g., `happiee-cakez-prod`), set a secure database password, and select region (e.g., `ap-south-1` Mumbai for Indian low-latency).

### Step 2.2: Execute Database Migrations
1. In the Supabase Dashboard, navigate to the **SQL Editor**.
2. Copy and paste the complete content of [`supabase/schema.sql`](./supabase/schema.sql).
3. Click **Run**. This creates:
   - `categories`, `products`, `enquiries`, `offers`, `offer_products`, `media`, `homepage_settings`, `site_settings`, `audit_logs` tables.
   - Optimized performance indexes.
   - Row Level Security (RLS) policies ensuring customer enquiry privacy and anonymous lead insert permissions.
4. Open a new SQL query tab, paste [`supabase/seed.sql`](./supabase/seed.sql), and click **Run** to load authentic categories and initial brownie items.

### Step 2.3: Configure Storage Bucket
1. In the Supabase Dashboard, navigate to **Storage**.
2. Click **"New Bucket"**.
3. Set Bucket name: `happiee-media`.
4. Toggle **Public Bucket: ON** (enables fast CDN serving of brownie photography).
5. Set File size limit: `5 MB`.
6. Set Allowed MIME types: `image/jpeg, image/png, image/webp, image/gif`.
7. Click **Save**.

### Step 2.4: Retrieve API Keys
Navigate to **Project Settings → API**:
- **Project URL**: `https://<project-ref>.supabase.co`
- **Project API Keys**:
  - `anon` `public`: Used for `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - `service_role` `secret`: Used for `SUPABASE_SERVICE_ROLE_KEY` (Keep secure! Never expose to browser).

---

## 3. Vercel Deployment Setup

### Step 3.1: Import Project to Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **"Add New... → Project"**.
3. Select your Git repository containing the Happiee-Cakez codebase.
4. Framework Preset: **Next.js** (auto-detected).
5. Build Command: `npm run build` (auto-detected).
6. Output Directory: `.next` (auto-detected).

### Step 3.2: Configure Environment Variables
In the Vercel project configuration, expand **"Environment Variables"** and add:

| Variable Name | Environment | Description |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Production, Preview, Dev | Canonical domain, e.g., `https://happiee-cakez.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Dev | Supabase Project URL (`https://xyz.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview, Dev | Supabase Public Anonymous API Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview, Dev | **Server-Only** Supabase Service Role Secret Key |
| `ADMIN_EMAIL` | Production, Preview, Dev | Admin portal login email (e.g., `admin@happiee-cakez.com`) |
| `ADMIN_PASSWORD` | Production, Preview, Dev | Master admin password (minimum 12 characters) |
| `ADMIN_SECRET_PASSCODE` | Production, Preview, Dev | Passcode backup secret (e.g., `happiee2026`) |
| `SESSION_SECRET` | Production, Preview, Dev | 32+ character random string for cryptographic session cookies |
| `NEXT_PUBLIC_GA_ID` | Production | *(Optional)* Google Analytics 4 ID (`G-XXXXXXXXXX`) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Production | *(Optional)* Google Search Console Verification Meta Tag |

> [!CAUTION]
> Never check the "Expose to Client" option or prepend `NEXT_PUBLIC_` to `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, or `SESSION_SECRET`.

### Step 3.3: Deploy
Click **"Deploy"**. Vercel will build and deploy the application to a global edge network.

---

## 4. Custom Domain & DNS Configuration

1. In the Vercel Dashboard, go to **Settings → Domains**.
2. Enter your custom domain (e.g., `happiee-cakez.com` and `www.happiee-cakez.com`).
3. Configure the DNS records at your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.):
   - **A Record**: `@` points to `76.76.21.21` (or IP provided by Vercel).
   - **CNAME Record**: `www` points to `cname.vercel-dns.com`.
4. Wait for DNS propagation (typically 5–30 minutes). Vercel will automatically provision a free, auto-renewing SSL certificate (HTTPS).
5. Update `NEXT_PUBLIC_SITE_URL` in Vercel to match your custom domain (e.g. `https://happiee-cakez.com`) and trigger a redeployment.

---

## 5. Google Search Console & SEO Submission

1. Open [Google Search Console](https://search.google.com/search-console).
2. Add Property using the **URL Prefix** method (`https://happiee-cakez.com`).
3. Verification: Use the HTML meta tag method or DNS verification. If using the HTML tag, set `NEXT_PUBLIC_GSC_VERIFICATION` in Vercel or configure via `/admin/seo`.
4. Navigate to **Sitemaps** in Google Search Console.
5. Enter `sitemap.xml` and click **Submit**.
6. Google will automatically index your active brownie collections, catalogue items, and promotional offers.

---

## 6. Post-Deployment Verification & Smoke Test

Execute this verification sequence on the live production URL:
1. **Homepage (`/`)**: Verify hero text, signature brownies, brand story, Instagram feed, and WhatsApp CTA.
2. **Brownie Catalogue (`/brownies`)**: Test category filter tabs and search bar.
3. **Product Detail (`/brownies/[slug]`)**: Test brownie specifications, eggless selector, and WhatsApp order CTA.
4. **Custom Brownie Atelier (`/customize`)**: Complete a 6-step custom order and verify WhatsApp message formatting.
5. **Promotional Offers (`/offers`)**: Verify active discount ribbons and details.
6. **Admin Login (`/admin/login`)**: Log in with configured admin credentials, verify dashboard metrics, and test updating a brownie.
7. **Security Check**: Confirm unauthenticated visits to `/admin` redirect to `/admin/login`.

---

## 7. Rollback & Disaster Recovery Procedures

### Instant Vercel Rollback
1. In the Vercel Dashboard, navigate to **Deployments**.
2. Locate the previous healthy deployment.
3. Click the **"..."** menu on that deployment and select **"Instant Rollback"** (or **"Promote to Production"**).
4. Traffic will switch instantaneously with zero downtime.

### Database Recovery
1. Supabase automatically creates daily point-in-time backups.
2. To restore: In the Supabase Dashboard, go to **Project Settings → Backups** and select the recovery timestamp.
