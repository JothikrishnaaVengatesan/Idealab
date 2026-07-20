# IDEA LAB WEB - Production Deployment Guide

This guide covers deploying the IDEA LAB platform using **Vercel** for the Frontend, **Railway/Render** for the Backend, and **Supabase** for the Database and Media Storage.

---

## 1. Supabase Setup (Database & Storage)

1. **Create Project**: Go to [Supabase](https://supabase.com) and create a new project.
2. **Database Schema**: 
   - You need to run the Alembic migrations against this database, OR
   - Export your local database schema using `pg_dump` and run it in the Supabase SQL Editor.
3. **Storage Bucket**:
   - Go to **Storage** in your Supabase dashboard.
   - Create a new bucket named `idealab-media`.
   - Make the bucket **Public**.
4. **Get Credentials**:
   - Go to **Project Settings -> API**.
   - Copy the `Project URL` (this is `SUPABASE_URL`).
   - Copy the `service_role` secret (this is `SUPABASE_SERVICE_KEY`).
   - Go to **Project Settings -> Database**.
   - Copy the **Connection String** (URI). For production, it's recommended to use the **Transaction** pooler (port 6543).

---

## 2. Backend Deployment (Railway or Render recommended)

While Vercel can run Python (and a `vercel.json` is provided), a persistent host like Railway or Render is highly recommended for FastAPI apps.

### Option A: Deploy on Railway (Recommended)
1. Go to [Railway.app](https://railway.app) and create a new project -> "Deploy from GitHub repo".
2. Select your repository.
3. Change the Root Directory to `backend` in the settings.
4. Add the following Environment Variables:
   - `ENVIRONMENT` = `production`
   - `DATABASE_URL` = `postgresql+asyncpg://...` (Your Supabase connection string)
   - `JWT_SECRET_KEY` = `(a random secure string)`
   - `ALLOWED_ORIGINS` = `(your frontend url, e.g. https://idealab.vercel.app)`
   - `SUPABASE_URL` = `(from step 1)`
   - `SUPABASE_SERVICE_KEY` = `(from step 1)`
   - `SUPABASE_BUCKET` = `idealab-media`
5. Railway will automatically detect the `Procfile` and `requirements.txt` and deploy the app.

### Option B: Deploy on Vercel Serverless
1. Import your project to Vercel.
2. Set the Root Directory to `backend`.
3. Add the same Environment Variables as above.
4. Vercel will use the provided `vercel.json` to deploy the Python functions.

---

## 3. Frontend Deployment (Vercel)

1. Import your project to Vercel.
2. Set the Root Directory to `frontend`.
3. Framework Preset: **Vite**.
4. Add Environment Variables:
   - `VITE_API_URL` = `https://your-backend-url.up.railway.app/api/v1` (replace with your actual backend URL)
5. Deploy! Vercel will automatically read the `vercel.json` in the frontend folder to handle Single Page Application (SPA) routing correctly.

---

## 4. Post-Deployment Checklist
- [ ] Create an initial Admin user directly in the Supabase database if one doesn't exist, so you can log into the dashboard.
- [ ] Test a media upload from the Admin Dashboard to verify Supabase Storage is working correctly.
- [ ] Verify frontend routes (like `/admin` or `/events`) load correctly when refreshed.
