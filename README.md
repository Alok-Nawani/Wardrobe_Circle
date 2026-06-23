# 👗 Wardrobe Circle

Wardrobe Circle is a hyper-local, peer-to-peer fashion rental marketplace. It allows users to digitize their closets, rent pieces they barely wear to people within their neighborhood, and utilize an AI Personal Stylist to curate outfits from their own clothes!

Built with a stunning, Apple-inspired dark-mode aesthetic and real-time features.

## ✨ Features
- **Hyper-Local Radius Search**: Find and rent items strictly within a 10km radius using precise geolocation.
- **Digital Twin Closet**: Digitize your wardrobe items and track their usage.
- **AI Personal Stylist**: Powered by Google Gemini AI, it recommends the perfect OOTD (Outfit of the Day) based on your real-time local weather, occasion, and your Digital Twin Closet.
- **Real-Time Chat**: Integrated WhatsApp-style messaging built with Socket.io for instant communication between renters and lenders.
- **Multi-Step Listing Wizard**: Beautiful UI for seamlessly adding new garments with dynamic pricing estimators.
- **Rental Dashboard**: Dedicated dashboard to track your active, pending, and completed lending/renting history.

## 🛠 Tech Stack
**Frontend:**
- React 19 + Vite
- Zustand (State Management)
- Tailwind CSS (Custom styled utility classes)
- React Router DOM
- Socket.io-client

**Backend:**
- Node.js & Express
- MongoDB (Mongoose)
- Socket.io
- Google Gemini SDK (`@google/generative-ai`)
- Cloudinary (Image Hosting)
- JWT Authentication

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or a MongoDB Atlas URI)
- Cloudinary Account (for image uploads)
- Google Gemini API Key

### 1. Clone the repository
```bash
git clone https://github.com/Alok-Nawani/Wardrobe_Circle.git
cd Wardrobe_Circle
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file inside the `/server` directory:
```env
NODE_ENV=development
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/wardrobe_circle

JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRY=1d
JWT_REFRESH_EXPIRY=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

GEMINI_API_KEY=your_gemini_api_key
OPENWEATHER_API_KEY=your_openweather_key
```
Seed the database with dummy users and 50+ localized fashion items:
```bash
node scripts/seed.js
```
Start the backend server:
```bash
npm start
# Server runs on http://localhost:5001
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```
Create a `.env` file inside the `/client` directory:
```env
VITE_API_URL=http://localhost:5001/api/v1
VITE_SOCKET_URL=http://localhost:5001
```
Start the frontend development server:
```bash
npm run dev
# Client runs on http://localhost:3000
```

---

## 🔐 Demo Credentials

If you seeded the database using the instructions above, you can log in immediately using these dummy credentials:

- **Email:** `alok@example.com`
- **Password:** `password123`

*(Note: The email `alok.nawani.official@gmail.com` is not seeded by default. You can register a fresh account with your real email via the UI!)*

---

## 🌍 Deployment Guide (Vercel & Render)

Because this is a MERN stack app with a persistent Socket.io server, it requires separate deployments for the frontend and backend. 

### Backend (Render / Railway / Heroku)
Vercel is strictly for Serverless Functions and does **not** support persistent WebSockets (Socket.io). You must deploy the `server/` directory to a platform like Render or Railway.
1. Connect your GitHub repo to Render.
2. Root Directory: `server`
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Add all the Environment Variables from your `server/.env`.

### Frontend (Vercel)
1. Import the repository into Vercel.
2. Root Directory: `client`
3. Framework Preset: **Vite**
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Environment Variables:
   - `VITE_API_URL`: Your deployed backend URL (e.g., `https://wardrobe-api.onrender.com/api/v1`)
   - `VITE_SOCKET_URL`: Your deployed backend URL (e.g., `https://wardrobe-api.onrender.com`)

Once both are deployed, Wardrobe Circle is fully live!
