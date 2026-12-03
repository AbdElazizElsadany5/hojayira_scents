# Hojayira Scents — Vercel Deployment Guide

## 1. MongoDB Atlas (Free Forever M0)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. In **Network Access**, allow `0.0.0.0/0` so Vercel Serverless Functions can connect from any region.
3. Copy your connection string (`mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/hojayira_scents?retryWrites=true&w=majority`).

## 2. Deploy on Vercel (1 Single Project: Frontend + Backend API)
1. Push the `d:\Hojayira` folder to **GitHub**.
2. Go to [Vercel Dashboard](https://vercel.com/new) → **Import Project** → choose your GitHub repository.
3. Vercel automatically reads `vercel.json` and configures:
   - **Build Command:** `npm --prefix frontend install && npm --prefix frontend run build`
   - **Output Directory:** `frontend/dist`
   - **API Route:** `api/index.js`
4. Under **Environment Variables**, add:
   - `MONGO_URI` = Your MongoDB Atlas connection string
   - `JWT_SECRET` = Any strong random string (e.g. `hojayira_prod_secret_2026`)
   - *(Optional)* `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` (or configure directly inside `/admin` -> **Telegram Bot**)
   - `GOOGLE_CLIENT_ID` = The OAuth Web Client ID (backend token audience validation)
   - `VITE_GOOGLE_CLIENT_ID` = The same OAuth Web Client ID (frontend Google sign-in button)
   - Do not add `GOOGLE_CLIENT_SECRET` for this sign-in flow. The frontend receives a Google ID token and the backend verifies it; a client secret is not used.
5. Click **Deploy**.

## 3. Product Images on Vercel
- Pre-loaded product images live in `frontend/public/images/` and are served from Vercel's CDN.
- Any new product image uploaded by the Admin in `/admin` is stored directly inside **MongoDB** (`UploadedImage` collection) and served at `/api/products/image/:imgId`, so it persists permanently and appears to all visitors!

## 4. Google Sign-In
- For local development, set `VITE_GOOGLE_CLIENT_ID` in `frontend/.env` and `GOOGLE_CLIENT_ID` in `backend/.env` to the same OAuth Web Client ID.
- In Vercel, add both variables in **Project Settings → Environment Variables** for each environment you deploy, then redeploy. Add the deployed site origin to **Authorized JavaScript origins** in Google Cloud Console. For local testing, add `http://localhost:5173` there too.
