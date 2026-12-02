# Live Deployment Guide (Render + Vercel)

This project is pre-configured for zero-cost, HTTPS-enabled production deployment using **Render** (NestJS Backend + Managed PostgreSQL) and **Vercel** (Next.js Frontend + PWA).

Because both Render and Vercel serve over HTTPS automatically, the **Install app** (PWA) button works out of the box on desktop and mobile devices.

---

## Step 1: Deploy Backend + PostgreSQL on Render

1. Open [Render Dashboard](https://dashboard.render.com) and click **New + -> Blueprint**.
2. Connect the GitHub repository `MirEashanZaman/student-tuition-payment-agent` and select branch **`Eashan`** (or merge `Eashan` into `main` first).
3. Render automatically detects `render.yaml` and creates:
   - `fintech-tuition-db` (Managed PostgreSQL)
   - `fintech-tuition-backend` (NestJS Docker service with health check `/api/health`)
4. When prompted for the synced environment variables:
   - `GEMINI_API_KEY`: Paste your Gemini API key (or enter `mock_key_offline_agent` to run the deterministic local routing engine).
   - `FRONTEND_URL`: Leave temporary placeholder `https://placeholder.vercel.app` (you will update this right after Step 2).
   - `CORS_ORIGINS`: Same as `FRONTEND_URL`.
5. Click **Apply** and wait for the deploy to turn green.
6. Verify your live backend health endpoint:
   ```text
   https://<your-render-service>.onrender.com/api/health
   ```
   Expected response: `{"status":"ok","database":"connected",...}`

---

## Step 2: Deploy Frontend (Next.js + PWA) on Vercel

1. Open [Vercel Dashboard](https://vercel.com/new) and import `MirEashanZaman/student-tuition-payment-agent`.
2. Set **Root Directory** to `frontend`.
3. Under **Environment Variables**, add:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://<your-render-service>.onrender.com/api`
4. Click **Deploy**.
5. Copy your new live Vercel URL (for example, `https://student-tuition-payment-agent.vercel.app`).

---

## Step 3: Connect CORS on Render

1. Go back to your `fintech-tuition-backend` service in Render -> **Environment**.
2. Update both `FRONTEND_URL` and `CORS_ORIGINS` to your exact Vercel URL (without a trailing slash):
   ```text
   https://student-tuition-payment-agent.vercel.app
   ```
3. Save changes (Render restarts the backend automatically in ~30 seconds).

---

## Step 4: Verify Live App & PWA Install

1. Open your Vercel URL in Chrome, Edge, or Safari.
2. Confirm the header shows **Install app** and live rates load from your Render backend.
3. Click **Install app** to install **Tuition Agent** directly onto your desktop or phone home screen.
4. Sign in with the seeded demo account (`STU-2026-BDT01` / `student123`) or register a new student account.
