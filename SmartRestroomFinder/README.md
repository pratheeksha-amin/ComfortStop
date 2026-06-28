# 🚽 Smart Restroom Finder

A traveler-friendly full-stack MERN web app to find nearby restrooms with offline PWA support, smart filters, cleanliness ratings, and an Emergency Hygiene Kit Locator.

---

## 📁 Project Structure

```
SmartRestroomFinder/
├── backend/
│   ├── server.js              # Express entry point
│   ├── seed.js                # Seed sample data
│   ├── .env                   # Environment variables
│   ├── config/db.js           # MongoDB connection
│   ├── models/
│   │   ├── Restroom.js        # Restroom schema (2dsphere indexed)
│   │   ├── Feedback.js        # Ratings + comments
│   │   ├── Note.js            # Traveler notes
│   │   ├── HygieneKit.js      # Hygiene kit sources
│   │   └── User.js            # Auth users
│   ├── controllers/
│   │   ├── restroomController.js
│   │   ├── feedbackController.js
│   │   ├── hygieneKitController.js
│   │   └── authController.js
│   ├── routes/
│   │   ├── restroomRoutes.js
│   │   ├── feedbackRoutes.js
│   │   ├── noteRoutes.js
│   │   ├── hygieneKitRoutes.js
│   │   └── authRoutes.js
│   └── middleware/auth.js     # JWT middleware
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json      # PWA manifest
│   │   └── service-worker.js  # Offline support + sync
│   └── src/
│       ├── components/
│       │   ├── MapView.jsx          # Core map + pins
│       │   ├── RestroomCard.jsx     # Restroom detail card
│       │   ├── HygieneKitCard.jsx   # Kit source card
│       │   ├── FilterPanel.jsx      # Accessibility filters
│       │   ├── Feedback.jsx         # Ratings + notes dialog
│       │   └── AddRestroomForm.jsx  # Add new restroom form
│       ├── pages/
│       │   ├── Home.jsx       # Map page
│       │   ├── Notes.jsx      # Browse traveler notes
│       │   └── Auth.jsx       # Login/Register
│       ├── context/AuthContext.js
│       ├── utils/api.js       # Axios + IndexedDB helpers
│       ├── serviceWorkerRegistration.js
│       ├── App.js
│       └── index.js
└── README.md
```

---

## ⚙️ Tech Stack

| Layer       | Tech                                    |
|-------------|----------------------------------------|
| Frontend    | React 18, Material UI 5, React-Leaflet |
| Backend     | Node.js, Express 4                     |
| Database    | MongoDB Atlas (or local)               |
| Auth        | JWT (jsonwebtoken + bcryptjs)          |
| Maps        | Leaflet + OpenStreetMap (free!)        |
| Offline     | Service Worker + IndexedDB             |
| PWA         | Web App Manifest + Workbox             |

---

## 🚀 Step-by-Step Setup & Testing Guide

---

### STEP 1: Prerequisites

Make sure you have installed:
- **Node.js** v18+ → https://nodejs.org
- **MongoDB** local OR a free **MongoDB Atlas** account → https://cloud.mongodb.com
- **Postman** → https://www.postman.com
- **Git** (optional)

Verify installations:
```bash
node -v       # should show v18.x.x or higher
npm -v        # should show 9.x or higher
mongod --version  # if using local MongoDB
```

---

### STEP 2: Clone & Setup

```bash
# If cloning from repo:
git clone <your-repo-url>
cd SmartRestroomFinder

# OR if you have the folder already:
cd SmartRestroomFinder
```

---

### STEP 3: Backend Setup

```bash
cd backend
npm install
```

#### 3a. Configure .env

Open `backend/.env` and set your MongoDB connection:

**Option A — Local MongoDB:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_restroom_finder
JWT_SECRET=mysecretkey123
NODE_ENV=development
```

**Option B — MongoDB Atlas (Recommended for production):**
1. Go to https://cloud.mongodb.com → Create free cluster
2. Click "Connect" → "Connect your application"
3. Copy the connection string and replace in .env:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smart_restroom_finder?retryWrites=true&w=majority
```
4. In Atlas → Network Access → Add IP Address → Allow from anywhere (0.0.0.0/0)

#### 3b. Start Backend Server

```bash
# Development (with auto-reload)
npm run dev

# OR Production
npm start
```

✅ You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected: localhost (or your Atlas cluster)
```

#### 3c. Test the Health Endpoint

Open browser or Postman:
```
GET http://localhost:5000/api/health
```
Expected response:
```json
{ "status": "OK", "message": "Smart Restroom Finder API is running 🚽" }
```

---

### STEP 4: Seed Sample Data

```bash
# In the backend/ directory
npm run seed
```

✅ Expected output:
```
✅ Connected to MongoDB
🗑️  Cleared existing data
✅ Seeded 5 restrooms
✅ Seeded 4 hygiene kit sources
🎉 Seed complete!
```

This adds restrooms and hygiene kit sources near Bengaluru (lat: 12.9716, lng: 77.5946).

---

### STEP 5: Test APIs with Postman

Import these as a Postman collection or test one by one:

#### 5a. GET Restrooms Near Location
```
GET http://localhost:5000/api/restrooms?lat=12.9716&lng=77.5946&radius=5000
```
Expected: Array of 5 restrooms sorted by proximity.

#### 5b. Filter Restrooms
```
GET http://localhost:5000/api/restrooms?lat=12.9716&lng=77.5946&wheelchair=true
GET http://localhost:5000/api/restrooms?lat=12.9716&lng=77.5946&isPaid=false
GET http://localhost:5000/api/restrooms?lat=12.9716&lng=77.5946&hasSoap=true&babyCare=true
```

#### 5c. POST Add New Restroom
```
POST http://localhost:5000/api/restrooms
Content-Type: application/json

{
  "name": "Test Restroom Near City Center",
  "lat": 12.9720,
  "lng": 77.5950,
  "address": "City Center, Bengaluru",
  "type": "Public",
  "accessibility": {
    "wheelchair": true,
    "babyCare": false,
    "gender": "All"
  },
  "filters": {
    "isPaid": false,
    "hasSoap": true,
    "hasTissue": true
  },
  "notes": "New clean restroom added by traveler"
}
```
Expected: `201 Created` with new restroom object.

#### 5d. POST Add Feedback
```
POST http://localhost:5000/api/feedback
Content-Type: application/json

{
  "restroomId": "<paste _id from step 5c>",
  "rating": 4,
  "comment": "Very clean and well-maintained!",
  "tags": ["Clean", "Well-stocked"],
  "userName": "Pratheeksha"
}
```

#### 5e. GET Feedback for a Restroom
```
GET http://localhost:5000/api/feedback/<restroomId>
```

#### 5f. POST Add Traveler Note
```
POST http://localhost:5000/api/notes
Content-Type: application/json

{
  "restroomId": "<restroomId>",
  "note": "The restroom is on the 2nd floor, near the food court.",
  "userName": "TravelBuddy"
}
```

#### 5g. GET Hygiene Kits Near Location
```
GET http://localhost:5000/api/hygienekits?lat=12.9716&lng=77.5946&radius=3000
```
Expected: Array of 4 nearby hygiene kit sources.

#### 5h. POST Add Hygiene Kit Source
```
POST http://localhost:5000/api/hygienekits
Content-Type: application/json

{
  "name": "Wellness Pharmacy",
  "lat": 12.9720,
  "lng": 77.5960,
  "address": "Near Bus Stand, Bengaluru",
  "type": "Pharmacy",
  "itemsAvailable": {
    "soap": true,
    "tissue": true,
    "sanitizer": true,
    "menstrualProducts": true
  },
  "openingHours": "9 AM - 8 PM",
  "contact": "080-12345678"
}
```

#### 5i. Auth - Register User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Pratheeksha",
  "email": "pratheeksha@example.com",
  "password": "password123"
}
```
Expected: User object with JWT token.

#### 5j. Auth - Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "pratheeksha@example.com",
  "password": "password123"
}
```
Copy the `token` from response for authenticated requests.

#### 5k. Mark Restroom as Needing Hygiene Kit
```
PATCH http://localhost:5000/api/restrooms/<restroomId>/hygiene-needed
Content-Type: application/json

{ "needed": true }
```

---

### STEP 6: Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Start the React development server:
```bash
npm start
```

The app will open at http://localhost:3000

> The `"proxy": "http://localhost:5000"` in package.json routes all `/api` calls to the backend automatically.

---

### STEP 7: Test Frontend Features

#### 7a. Map View
1. Open http://localhost:3000
2. Allow location access when prompted
3. You should see:
   - 🔴 Red dot = Your location
   - 🚽 Blue toilet pins = Restrooms
   - 💊 Purple pins = Hygiene Kit Sources
4. If you're not in Bengaluru, the map defaults to Bengaluru center (seeded data area)

**To test with seeded data from any location:**
Temporarily change `DEFAULT_LOCATION` in `MapView.jsx`:
```js
const DEFAULT_LOCATION = { lat: 12.9716, lng: 77.5946 };
```
This is already set to Bengaluru.

#### 7b. Filter Panel
1. Click the **Filters** button (top-right of map)
2. Toggle "Wheelchair Accessible" → restrooms filter
3. Set Gender → "Female" → reloads filtered restrooms
4. Toggle "Free Only" → shows only free restrooms
5. Click **Apply** → map updates with filtered pins
6. Click **Reset** → all restrooms return

#### 7c. Click a Restroom Pin
1. Click any 🚽 pin on the map
2. A **RestroomCard** appears at bottom-left showing:
   - Name, type, rating, accessibility chips
   - "No Soap/Tissue" warning if flagged
3. Click **"Rate & Review"** → opens rating dialog
4. Give a star rating, add tags and comment, click Submit
5. Click **"Traveler Notes"** → see/add notes
6. Click **"No Soap/Tissue"** → marks restroom as needing hygiene kit

#### 7d. Click a Hygiene Kit Pin
1. Click any 💊 pin on the map
2. A **HygieneKitCard** appears showing:
   - Name, type icon, available items chips
   - Opening hours and contact

#### 7e. Add New Restroom
1. Click the **+** (blue FAB button) at bottom-right
2. Fill in name, latitude, longitude (click "My Loc" to auto-fill)
3. Select type, gender, accessibility options
4. Toggle available features (soap, tissue, etc.)
5. Click **"Add Restroom"** → new pin appears on map

#### 7f. Notes Page
1. Click the **Notes** icon in the bottom navigation
2. Paste a restroom `_id` from Postman/MongoDB
3. Click **Load** → see existing notes
4. Type a note → click **Add Note**

#### 7g. Login / Register
1. Click **Login** in bottom navigation
2. Register with email/password
3. After login, your name appears in the nav
4. Logged-in users' names appear on feedback/notes

---

### STEP 8: Test Offline Mode (PWA)

#### 8a. Enable Service Worker (Build Mode)
Service workers only work fully in production builds:
```bash
cd frontend
npm run build
npx serve -s build -p 3000
```
Open http://localhost:3000

#### 8b. Cache Data First (Online)
1. Open the app and allow location
2. Browse the map (data gets cached in IndexedDB + Service Worker)

#### 8c. Go Offline
**Method 1 — Chrome DevTools:**
1. Open DevTools (F12) → Network tab
2. Change "No throttling" dropdown to **"Offline"**

**Method 2 — Disconnect WiFi/ethernet physically**

#### 8d. Test Offline Functionality
1. Refresh the page → app still loads (service worker serves cached shell)
2. The map shows **"📵 Offline Mode — Showing cached data"** alert
3. Previously loaded restrooms and hygiene kit pins still appear
4. Top-right shows **"Offline"** badge in red/orange

#### 8e. Add Data While Offline
1. Click **+** to add a restroom while offline
2. App shows: *"Saved offline. Will sync when online."*
3. Data is stored in IndexedDB `pending` store

#### 8f. Reconnect and Verify Sync
1. Turn network back on (Chrome DevTools → change back to "No throttling")
2. App shows: **"Back online! Syncing data..."** snackbar
3. Service worker's `sync` event fires → pending POST requests sent
4. New restroom appears on the live map

#### 8g. Inspect IndexedDB Cache (Advanced)
1. Chrome DevTools → Application tab
2. → Storage → IndexedDB → `RestroomCache`
   - `restrooms` key → cached restroom array
   - `hygieneKits` key → cached kit array
3. → IndexedDB → `RestroomFinderOffline`
   - `pending` store → offline-queued POST requests

---

### STEP 9: Verify MongoDB Data

Using MongoDB Compass or Atlas UI:

**Connect with local MongoDB:**
```
mongodb://localhost:27017
```

**Collections to check:**
- `restrooms` → 5 seeded + any you added
- `hygienekits` → 4 seeded + any you added
- `feedbacks` → any ratings you submitted
- `notes` → any traveler notes
- `users` → any registered accounts

**Verify 2dsphere index:**
```js
// In MongoDB Shell or Compass:
db.restrooms.getIndexes()
// Should include: { "location": "2dsphere" }
```

---

## 🔌 API Reference Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/restrooms?lat=&lng=&radius=` | Get nearby restrooms |
| POST | `/api/restrooms` | Add new restroom |
| GET | `/api/restrooms/:id` | Get restroom by ID |
| PATCH | `/api/restrooms/:id/hygiene-needed` | Flag no soap/tissue |
| POST | `/api/feedback` | Add rating + review |
| GET | `/api/feedback/:restroomId` | Get feedback for restroom |
| POST | `/api/notes` | Add traveler note |
| GET | `/api/notes/:restroomId` | Get notes for restroom |
| GET | `/api/hygienekits?lat=&lng=` | Get nearby hygiene kits |
| POST | `/api/hygienekits` | Add hygiene kit source |
| GET | `/api/hygienekits/:id` | Get kit by ID |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT token |
| GET | `/api/auth/me` | Get current user (Bearer token) |

---

## 🧪 Filter Query Parameters

| Param | Type | Example |
|-------|------|---------|
| `lat` | number | `12.9716` |
| `lng` | number | `77.5946` |
| `radius` | number (meters) | `5000` |
| `wheelchair` | boolean | `true` |
| `babyCare` | boolean | `true` |
| `gender` | string | `Male`, `Female`, `Unisex`, `All` |
| `isPaid` | string | `false` (for free restrooms) |
| `hasSoap` | boolean | `true` |

---

## 🐞 Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on frontend | Make sure backend is running on port 5000 |
| Map shows blank | Check internet (Leaflet loads tiles from OpenStreetMap) |
| No restrooms on map | You may not be in Bengaluru; seeded data is there. Either add data at your location, or change DEFAULT_LOCATION in MapView.jsx |
| MongoDB connection error | Check MONGO_URI in .env; whitelist your IP in Atlas |
| Service Worker not registering | Use `npm run build` + `npx serve -s build` for full SW support |
| CORS error | Ensure CORS origin in server.js matches your frontend port |
| `Cannot read property coordinates` | Ensure MongoDB 2dsphere index exists; run `npm run seed` first |

---

## 🏗️ Future Improvements

- Google Maps integration (replace OpenStreetMap)
- Photo uploads for restrooms (Multer + Cloudinary)
- Admin dashboard for verifying restrooms
- Push notifications (e.g., "Restroom nearby needs hygiene kit")
- Multi-language support
- Real-time updates with Socket.io

---

## 👩‍💻 Author

Built with ❤️ as a MERN full-stack project.  
Stack: React + MUI + Leaflet | Node + Express | MongoDB Atlas | JWT | PWA

---
