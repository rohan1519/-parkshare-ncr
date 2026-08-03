# ParkShare NCR - Crowdsourced Parking & Traffic-Optimized Spot Rental

A real-time crowdsourced parking spot finder, private yard host booking, and GPS traffic route optimization platform designed for Ghaziabad, Delhi-NCR, and major Indian cities.

---

## 📌 GitHub Repository Details

- **Repository Name:** `parkshare-ncr` (or `parkshare-ncr-app`)
- **Short Description:** Real-time crowdsourced parking finder, private host spot booking, & GPS traffic-optimized route platform for Delhi-NCR cities.

---

## 🚀 Deployment Guide

### Deploying to Vercel

1. **Push your code to GitHub**:
   - Go to **Settings** menu in AI Studio and select **Export to GitHub** (or download ZIP and push manually).
2. **Import to Vercel**:
   - Log in to [Vercel](https://vercel.com).
   - Click **Add New** → **Project**.
   - Select your GitHub repository (`parkshare-ncr`).
3. **Build Settings**:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - Add `GEMINI_API_KEY` if using backend features, or configure client environment variables as listed in `.env.example`.
5. Click **Deploy**. The included `vercel.json` will automatically handle SPA routing.

---

## ✨ Features

- **📍 GPS Geolocation & Traffic Optimizer**: Uses current live GPS coordinates to calculate distance, traffic congestion levels, and real-time ETAs across Delhi-NCR cities (Ghaziabad, Noida, Delhi, Gurgaon). Highlighted with an **OPTIMIZED ROUTE** badge.
- **🏠 Private Host Spot Booking**: Earn income by listing unused private driveways or book verified gated spots.
- **⭐ Driver Reviews & Karma System**: Rate hosts, leave verified driver feedback, and earn Karma points for verified reviews.
- **📱 QR Code Scannable Passes**: Generate instant scannable booking passes with 15-minute countdown reminders.
- **🌐 Dual Language Support**: Full Hindi (हिंदी) and English user interface.
