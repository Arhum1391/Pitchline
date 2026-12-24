# Pitchline — Sports Ground Booking System

Full-stack Sports Ground Booking application built with **Node.js + Express + MongoDB/Mongoose + JWT + React (Vite)**.

## Features Covered
- **Two User Roles (`user` & `admin`)** authenticated via JWT (`bcryptjs` password hashing).
  - Normal users can create and view **only their own** bookings.
  - Admins can view, edit, advance status, and delete **all** bookings.
- **Main Record (`Booking`)**: `id`, `userName`, `title`, `category` (`Cricket`, `Football`, `Basketball`, `Tennis`, `Badminton`), `playersCount` (numeric), `date`, and `status`.
- **Strict Fixed Status Order**: `Pending` → `Verified` → `Confirmed` → `Completed`. Skipping or reversing status steps returns `400 Bad Request`.
- **Request Logging & Error Handling**: Logs method + URL + status code + latency for every request; validates MongoDB ObjectIds (`400`) and unknown routes (`404`).
- **MongoDB Aggregation**: `GET /api/bookings/stats/pending-by-category` aggregates the count of bookings not yet completed in each sport category.
- **React Frontend**: Routing between `/login`, `/bookings` (table + status/sport filter + live aggregation strip + admin controls), and `/bookings/new` (validated booking form + live ground pass preview).

## Setup & Run

### 1. Backend (`server/`)
Make sure MongoDB is running locally (default: `mongodb://127.0.0.1:27017/sports_ground_booking`), or set `MONGODB_URI` in `server/.env`.

```powershell
cd d:\AWT\server
npm install
npm run seed
npm run dev
```

### 2. Frontend (`client/`)
```powershell
cd d:\AWT\client
npm install
npm run dev
```

Open `http://localhost:5173`.

### Seeded Demo Accounts
- **Admin (Khair ul Wara):** `admin@grounds.edu` / `password123`
- **Player (Arhum Fareed):** `arhum.fareed@grounds.edu` / `password123`
- **Player (Ayesha Raza):** `ayesha@grounds.edu` / `password123`
