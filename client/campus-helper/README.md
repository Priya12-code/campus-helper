# 🏫 Campus Helper

A full-stack web app that gives college students one place for their **timetable**, **shared notes**, **complaints**, and **notices**, with an **admin panel** for staff.

Built as my final-year project at Universal College of Engineering (UCE Kaman), Computer Engineering.

## 🔗 Live demo

- **App:** ✏️ https://YOUR-VERCEL-ADDRESS.vercel.app
- **API:** ✏️ https://YOUR-RENDER-ADDRESS.onrender.com

> ⏳ The backend runs on a free plan and sleeps after 15 minutes without visitors. The first request can take up to a minute to wake it up.

**Demo student login** (public demo data, please don't enter real information):

| Email | Password |
|---|---|
| ✏️ demo.student@example.com | ✏️ your-demo-password |

The admin panel is not public. Ask me for a walkthrough.

## ✨ Features

**For students**
- 🔐 Register, log in, and stay logged in securely
- 🗓️ Personal weekly timetable (add, edit, delete) with "today's classes" on the home page
- 📚 Shared notes board: share a link, filter by subject, search by title, delete your own
- 📝 Raise complaints (Wi-Fi, lab, canteen, other) and track their status
- 📢 Read campus notices

**For admins**
- 👀 See every complaint with the student's details
- 🔄 Change complaint status: pending → in progress → solved
- 📣 Post and delete notices

## 🛠️ Tech stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT, bcrypt |
| Security | helmet, express-rate-limit, CORS allowlist |
| Hosting | Vercel (frontend), Render (backend) |

## 🧩 How it works

```
 Browser (React on Vercel)
        │  HTTPS + JWT in the Authorization header
        ▼
 API (Express on Render)  ──►  MongoDB Atlas
   auth · timetable · notes · complaints · notices
```

## 🔌 API overview

| Area | Endpoints | Who can use it |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Everyone / logged in |
| Timetable | `GET`, `POST`, `PUT /:id`, `DELETE /:id` on `/api/timetable` | Owner only |
| Notes | `GET`, `GET /subjects`, `POST`, `DELETE /:id` on `/api/notes` | Logged in / owner or admin |
| Complaints | `GET /mine`, `POST`, `GET /all`, `PUT /:id/status` on `/api/complaints` | Student / admin |
| Notices | `GET`, `POST`, `DELETE /:id` on `/api/notices` | Everyone / admin |

## 🔒 Security

- Passwords are hashed with **bcrypt**, never stored in plain text
- **JWT** login tokens that expire after 7 days, with the role stored inside
- **Role-based access** checked on the server for every admin route
- **Ownership checks**: timetables are private, and notes can only be deleted by their owner or an admin
- **Rate limiting** on login and register to slow down password guessing
- **helmet** security headers and a small request-size limit
- **CORS allowlist** so only the real website can call the API
- Links must start with `http://` or `https://`, and search text is escaped before use
- Secrets live in environment variables and are never committed


| 

**Mobile view**

<img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="260" />

## 🚀 Run it locally

You need **Node.js** and a free **MongoDB Atlas** cluster.

```bash
git clone https://github.com/Priya12-code/campus-helper.git
cd campus-helper
```

**1. Backend**
```bash
cd server
npm install
```
Create a file named `.env` inside `server` (use `.env.example` as a guide) and fill in your own values, then:
```bash
npm run dev
```

**2. Frontend** (in a second terminal)
```bash
cd client
npm install
npm run dev
```
Open **http://localhost:5173**.

**Environment variables**

| File | Variable | Meaning |
|---|---|---|
| `server/.env` | `PORT` | Port for the API (default 5000) |
| `server/.env` | `MONGO_URI` | Your MongoDB connection string |
| `server/.env` | `JWT_SECRET` | A long random secret for signing tokens |
| `server/.env` | `FRONTEND_URL` | Your website address (production only) |
| `client/.env` | `VITE_API_URL` | The API address, ending in `/api` (production only) |

**Making an admin:** register normally, then open MongoDB Atlas → Browse Collections → `users`, and change that user's `role` from `student` to `admin`. Log in again to get a fresh token.

## ⚠️ Known limitations

- No email verification or password reset yet
- Admin accounts are created by hand in the database
- Free hosting means a slow first request after a period of inactivity

## 🔮 Future scope

- Push notifications for new notices
- AI chatbot ("When is my next class?")
- Attendance tracker
- Automatic complaint categorisation using NLP

## 👩‍💻 Author

**Priya** · Computer Engineering, Universal College of Engineering (UCE Kaman)
GitHub: [@Priya12-code](https://github.com/Priya12-code)