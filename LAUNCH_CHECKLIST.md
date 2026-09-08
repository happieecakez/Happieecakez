# Happiee-Cakez — Production Launch Checklist

**Tagline:** *"YOUR DAILY DOSE OF HAPPINESS"*  
**Primary Conversion:** WhatsApp Direct (`+91 91500 45343`)  
**Deployment Target:** Vercel + Supabase Managed PostgreSQL

---

## 1. Supabase Production Setup
- [ ] **Create Production Supabase Project**: Set up a new project in the closest region (e.g. `ap-south-1` Mumbai).
- [ ] **Execute Consolidated Migrations**: Apply `supabase/schema.sql` (Tables, Indexes, RLS Policies, Triggers).
- [ ] **Execute Clean Seed Data**: Apply `supabase/seed.sql` to populate authentic brownie flavours, categories, and initial promotional offers.
- [ ] **Verify Storage Bucket**: Ensure `happiee-media` bucket is created, configured as public for CDN reads, and RLS policies allow authenticated/service-role writes.
- [ ] **Copy API Credentials**: Collect `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

---

## 2. Vercel Project Setup & Environment Variables
- [ ] **Link Git Repository**: Connect the GitHub / GitLab repository to Vercel.
- [ ] **Configure Build Settings**:
  - Framework: `Next.js`
  - Build Command: `npm run build`
  - Node Version: `20.x` or `18.x`
- [ ] **Configure Environment Variables (Production & Preview)**:
  - `NEXT_PUBLIC_SUPABASE_URL` = `https://<your-project>.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<your-anon-key>`
  - `SUPABASE_SERVICE_ROLE_KEY` = `<your-service-role-key>` (Server Only)
  - `ADMIN_PASSWORD` = `<strong-random-password-min-16-chars>` (Server Only)
  - `JWT_SECRET` = `<high-entropy-jwt-secret-min-32-chars>` (Server Only)
  - `NEXT_PUBLIC_SITE_URL` = `https://happiee-cakez.com` (or your actual domain)
  - `NEXT_PUBLIC_WHATSAPP_NUMBER` = `9150045343`
  - `NEXT_PUBLIC_BUSINESS_NAME` = `Happiee-Cakez`
  - `NEXT_PUBLIC_BUSINESS_CITY` = `Chennai`
- [ ] **Verify Secret Shielding**: Ensure `ADMIN_PASSWORD`, `JWT_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` are NEVER prefixed with `NEXT_PUBLIC_`.

---

## 3. Custom Domain & DNS Configuration
- [ ] **Add Custom Domain in Vercel**: Add `happiee-cakez.com` and `www.happiee-cakez.com`.
- [ ] **Configure DNS Records**:
  - Apex domain `happiee-cakez.com`: `A` record pointing to `76.76.21.21` (Vercel Anycast IP).
  - Subdomain `www.happiee-cakez.com`: `CNAME` record pointing to `cname.vercel-dns.com`.
- [ ] **Verify SSL/TLS Certificate**: Wait for Vercel's automated Let's Encrypt SSL issuance to complete.
- [ ] **Enforce HTTPS & Apex Redirection**: Configure redirection from `www` to apex (or vice versa) in Vercel domain settings.

---

## 4. WhatsApp & Customer Flow Verification
- [ ] **Verify WhatsApp Direct Link**: Test clicking "Order via WhatsApp" / "Enquire" buttons on both desktop and mobile; ensure WhatsApp opens with pre-filled message text directed to `9150045343`.
- [ ] **Verify Custom Box Builder**: Build a 4-piece / 6-piece box, click WhatsApp checkout, confirm box breakdown format in WhatsApp text.
- [ ] **Verify Lead Capture CRM**: Send a test enquiry from the contact modal / product page; check that it records in Supabase `enquiries` table and appears in the Admin CRM panel.
- [ ] **Verify Zero Customer Login**: Confirm there are no customer signup, login, password, or cart checkout barriers on any public page.

---

## 5. Admin Panel Security & Functionality
- [ ] **Test Admin Login**: Visit `/admin/login`, enter `ADMIN_PASSWORD`, verify secure `Set-Cookie: admin_session` with `HttpOnly; Secure; SameSite=Strict`.
- [ ] **Test Rate Limiting**: Attempt 6+ consecutive failed logins and verify HTTP 429 rate limit lock.
- [ ] **Test Product Management**: Add, update, toggle availability, and re-order brownie items.
- [ ] **Test Media Library**: Upload a brownie image; confirm preview and Supabase storage upload.
- [ ] **Test Offers & Banner CMS**: Toggle festive banner or discount banner; verify instant appearance on homepage.
- [ ] **Test Homepage CMS**: Update hero heading or announcement text; verify updates render on the live customer homepage.

---

## 6. SEO, Social Sharing & Analytics
- [ ] **Submit Sitemap**: Submit `https://happiee-cakez.com/sitemap.xml` in Google Search Console.
- [ ] **Verify Robots.txt**: Visit `/robots.txt` and confirm `/admin` is disallowed while public catalogue routes are allowed.
- [ ] **Verify OpenGraph & Twitter Cards**: Test product and homepage URLs in [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) and [Twitter Card Validator](https://cards-dev.twitter.com/validator).
- [ ] **Verify Schema.org Structured Data**: Test `/`, `/brownies`, and `/brownies/[slug]` using [Google Rich Results Test](https://search.google.com/test/rich-results) for `Bakery`, `Product`, `OfferCatalog`, and `BreadcrumbList`.

---

## 7. Performance, Reliability & Rollback
- [ ] **Run Lighthouse Audit**: Verify Performance > 90, Accessibility > 95, Best Practices > 95, SEO = 100.
- [ ] **Verify Image Optimization**: Confirm images are served in modern WebP / AVIF formats with responsive `srcset`.
- [ ] **Rollback Preparedness**: Confirm team knows how to execute an instant 1-click rollback in the Vercel dashboard if needed.
