# CopyCraft AI — College Project Edition

A complete, production-grade full-stack AI Content & Copywriting Platform built with the **MERN Stack** (MongoDB, Express.js, React 18, Node.js), Vite, Tailwind CSS, JWT Authentication, and Google Gemini AI.

> **College Project Edition**: All features are unlocked with **unlimited AI generations** and zero subscription paywalls or credit restrictions—ready for academic presentation, demonstration, and grading.

---

## 🌟 Key Features

### 🔐 1. Authentication & Security
- Secure password hashing using **bcryptjs**.
- Stateless session tokens using **JSON Web Tokens (JWT)**.
- Protected React routing (`/app/*`) with persistent auth state in `localStorage`.
- User-specific content isolation: Every user/student manages their own personal content library.

### 🧠 2. AI Copywriting Engine & Prompt Engineering
- **Dual-Engine Architecture**: Integrated with **Google Gemini 1.5** via REST API (when `GEMINI_API_KEY` is provided), plus an intelligent contextual prompt template engine.
- 5 Pre-engineered Formats:
  - **Blog Post**: Structured SEO articles with headings, takeaways, and meta description.
  - **Social Media Post**: Viral hooks, Twitter/X thread breakdown, emojis, and hashtags.
  - **High-Converting Email**: Subject line variations, PAS framework, CTA copy.
  - **Product Description**: Feature-benefit matrix, specifications, guarantees.
  - **Ad Copy & Hooks**: Problem-agitate-solve variations, PPC headlines, and ad copy.
- 7 Voice Tones: *Professional, Casual, Persuasive, Enthusiastic, Witty, Informative, Authoritative*.

### 📝 3. Full Content CRUD & Revisions
- **In-Place Live Editor**: Edit any saved content item with instant database persistence (`PUT /api/content/:id`).
- **Version History**: Tracks previous content snapshots whenever revisions are made.
- **Instant File Exports**: Download copy directly as Markdown (`.md`) or Plain Text (`.txt`).
- **One-Click Clipboard Copy**: Instant feedback toast.
- **Search & Filters**: Real-time keyword search and content type filter pills.

### 🛡️ 4. Administrator Governance & Analytics Portal
- Dedicated Admin Dashboard at `/app/admin` (auto-granted to the first registered user).
- Aggregated Platform Metrics: Total registered users, total saved documents, and total words synthesized.
- User Directory: View user accounts, toggle administrator roles, and delete accounts.

---

## 📁 Project Structure

```text
ai-content-platform/
├── client/                     # React 18 + Vite Frontend
│   ├── src/
│   │   ├── components/         # Layout, Navbar, Sidebar, ProtectedRoute, Toast
│   │   ├── context/            # AuthContext (JWT, user state, login/logout)
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx # Marketing homepage with CTA & feature grid
│   │   │   ├── LoginPage.jsx   # User login with demo autofill
│   │   │   ├── RegisterPage.jsx# Account creation with password validation
│   │   │   ├── Dashboard.jsx   # Real-time metrics & recent drafts
│   │   │   ├── GeneratorPage.jsx # AI prompt workspace & live generator
│   │   │   ├── MyContentPage.jsx # Library with Edit, Delete, Export & Search
│   │   │   └── AdminPage.jsx   # Admin portal & user governance
│   │   ├── services/
│   │   │   └── api.js          # Axios client with Bearer token interceptor
│   │   ├── App.jsx             # React Router routing tree
│   │   └── main.jsx
│   └── package.json
│
├── server/                     # Express.js REST API
│   ├── config/
│   │   └── db.js               # Mongoose MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Profile
│   │   ├── contentController.js# AI Generation, CRUD, Revision History
│   │   └── adminController.js  # Platform statistics & user administration
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect & admin role guard
│   │   ├── creditMiddleware.js # Unlimited college edition access
│   │   └── errorMiddleware.js  # Centralized error & 404 handler
│   ├── models/
│   │   ├── User.js             # User schema with bcrypt & role
│   │   └── Content.js          # Content schema with user ref & version history
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth
│   │   ├── contentRoutes.js    # /api/content
│   │   └── adminRoutes.js      # /api/admin
│   ├── services/
│   │   └── aiService.js        # Google Gemini API & prompt engine
│   ├── .env                    # PORT, MONGO_URI, JWT_SECRET, GEMINI_API_KEY
│   ├── verify_api.js           # Automated end-to-end verification suite
│   ├── server.js               # Express application entrypoint
│   └── package.json
│
└── README.md
```

---

## 🏃 Exact Commands to Run

### 1. Backend Server (Terminal 1)
```powershell
cd C:\Users\adith\.gemini\antigravity\scratch\ai-content-platform\server
npm run dev
```
*Backend runs on `http://localhost:5000`*

### 2. Frontend Client (Terminal 2)
```powershell
cd C:\Users\adith\.gemini\antigravity\scratch\ai-content-platform\client
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 🔑 Presentation / Demo Tips

1. **User Registration & Login**: Open `http://localhost:5173`, create a new account or use the **"Fill Demo"** button on the Login page. The first account created automatically becomes an **Administrator**.
2. **AI Generation Demo**: Navigate to **AI Generator**, select *Blog Post* or *Social Media Post*, input a topic (e.g. *"Future of Quantum Computing"*), choose a tone (*Persuasive*), and click **Generate AI Content**.
3. **Export Demo**: Show file downloading as `.md` or `.txt`, and clipboard copy.
4. **Library & CRUD Demo**: Go to **My Content**, edit a post to showcase the version history incrementing (v1 -> v2), search by keywords, and delete an item.
5. **Admin Portal**: Click **Admin Panel** in the sidebar to present platform-wide analytics, total words synthesized, and user governance to evaluators!
