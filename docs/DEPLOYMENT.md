# Live Deployment Guide (Neon + Render + Vercel)

**Live Production URL:** [https://student-tuition-payment-agent.vercel.app/](https://student-tuition-payment-agent.vercel.app/)

This project is pre-configured for permanent free-tier, HTTPS-enabled production deployment using **Neon** (Serverless PostgreSQL — no 30-day expiry), **Render** (NestJS Backend), and **Vercel** (Next.js Frontend + PWA).

Because Render and Vercel serve over HTTPS automatically, the **Install app** (PWA) button works out of the box on desktop and mobile devices.

---

## Step 1: Create a Free PostgreSQL Database on Neon

1. Open [Neon Console](https://console.neon.tech) and sign in with GitHub or Google.
2. Click **New Project**, name it `fintech-tuition-db`, select the region closest to your Render region (e.g., `US East` / `AWS us-east-1`), and click **Create project**.
3. Click **Connect** -> copy the **Connection string** (choose **Pooled connection**):
   ```text
   postgresql://<user>:<password>@<host>-pooler.<region>.aws.neon.tech/neondb?sslmode=require
   ```
   *(The backend automatically enables TLS/SSL for `.neon.tech` and runs all schema migrations and seed data on first startup.)*

---

## Step 2: Deploy Backend on Render

1. Open [Render Dashboard](https://dashboard.render.com) and click **New + -> Blueprint**.
2. Connect the GitHub repository `MirEashanZaman/student-tuition-payment-agent` and select branch **`Eashan`**.
3. Render automatically detects `render.yaml` and creates `fintech-tuition-backend` (Docker service with `/api/health` check).
4. Enter the 4 prompted environment variables:
   - `DATABASE_URL`: Paste your Neon connection string from Step 1.
   - `GEMINI_API_KEY`: Paste your Gemini API key (or `mock_key_offline_agent`).
   - `FRONTEND_URL`: `https://placeholder.vercel.app` *(updated in Step 4)*.
   - `CORS_ORIGINS`: `https://placeholder.vercel.app` *(updated in Step 4)*.
5. Click **Deploy Blueprint** and wait for `https://<your-render-service>.onrender.com/api/health` to return `{"status":"ok","database":"connected",...}`.

---

## Step 3: Deploy Frontend (Next.js + PWA) on Vercel

1. Open [Vercel Dashboard](https://vercel.com/new) and import `MirEashanZaman/student-tuition-payment-agent`.
2. Set **Root Directory** to `frontend`.
3. Under **Environment Variables**, add:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://<your-render-service>.onrender.com/api`
4. Click **Deploy** and copy your live Vercel URL (e.g., `https://student-tuition-payment-agent.vercel.app`).

---

## Step 4: Connect CORS on Render

1. Go back to your `fintech-tuition-backend` service in Render -> **Environment**.
2. Update both `FRONTEND_URL` and `CORS_ORIGINS` to your exact Vercel URL (without a trailing slash).
3. Save changes (Render restarts automatically).

---

## Step 5: Verify Live App & PWA Install

1. Open your Vercel URL in Chrome, Edge, or Safari.
2. Click **Install app** in the header to install **Tuition Agent** directly onto your desktop or phone home screen.
3. Sign in with the seeded demo account (`STU-2026-BDT01` / `student123`) or register a new student account.
