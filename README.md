# EXCHANZA — Anonymous Skill Exchange Platform

> Trade skills, not money. Connect with learners and teachers worldwide.

**Built by Shruti Panjiyar**

---

## What is EXCHANZA?

EXCHANZA is a full-stack web application where students and professionals can exchange skills with each other — no money involved. You teach what you know, and learn what you need.

- 🔄 Teach DSA → Learn UI/UX Design
- ⚡ Earn XP and badges for every session
- 💬 Real-time chat with your skill partner
- 📅 Schedule and track sessions
- 🏆 Compete on the leaderboard
- 🌐 Join skill-based communities

---

## Tech Stack

**Frontend:** React.js, Vite, Tailwind CSS, Framer Motion, Redux Toolkit, Socket.io Client

**Backend:** Node.js, Express.js, MongoDB, Socket.io, JWT Auth, Passport.js

---

## Getting Started

### 1. Install dependencies

```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Open .env and fill in MONGODB_URI and JWT_SECRET
```

### 3. Setup badges

```bash
cd server
node seedData.js
```

### 4. Run the app

```bash
# From root folder
npm run dev
```

Open **http://localhost:5173**

---

## Contact

- 📧 Email: shrutipanjiyar8@gmail.com
- 📱 WhatsApp: +91 82714 60401
- 💳 PhonePe: shrutipanjiyar@ybl

---

© 2026 EXCHANZA — Built by Shruti Panjiyar
