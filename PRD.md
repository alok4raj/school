# 📋 Product Requirements Document (PRD)

## India Government Schools Platform 🇮🇳

| Field | Details |
|-------|---------|
| **Project Name** | India Government Schools Platform |
| **Version** | 1.0.0 |
| **Author** | Alok Raj |
| **Created** | March 2026 |
| **Status** | ✅ Development Complete |
| **Stack** | MERN (MongoDB, Express, React, Node.js) |

---

## 1. Executive Summary

The **India Government Schools Platform** is a production-grade, full-stack web application that serves as a **national directory and management system** for all government schools in India. It leverages the official **UDISE+ (Unified District Information System for Education Plus)** open data — covering **16.6 lakh+ schools** — to provide a searchable, filterable, and analytically rich interface for exploring India's vast public education infrastructure.

---

## 2. Problem Statement

India has **over 1.5 million government schools** spread across 36 states and union territories. Despite the Ministry of Education maintaining the UDISE+ database, there is **no user-friendly, modern web interface** that allows:

- 🔍 Citizens to **search and discover** schools by name, location, or category
- 📊 Researchers to **analyze** school distribution, management types, and infrastructure
- 🗺️ Policymakers to **visualize** state-wise and district-wise education data
- 👨‍💼 Administrators to **manage** school, student, and teacher records

This platform **bridges that gap** by transforming raw UDISE+ CSV data into an interactive, multilingual, and mobile-ready web application.

---

## 3. Target Users

| Persona | Use Case | Access Level |
|---------|----------|--------------|
| **Parents / Citizens** | Search schools by name, location, category. View school details. | Public (no login) |
| **Researchers / Journalists** | Analyze state-wise distribution, category breakdowns, management types. | Public (no login) |
| **Education Officials** | View analytics dashboard, drill down by state → district → block. | Public (no login) |
| **Platform Administrators** | Create/update school records, manage students and teachers. | Admin (JWT login) |

---

## 4. Functional Requirements

### 4.1 School Directory (Core)

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-01 | Full-text search by school name, district, state | P0 | ✅ Done |
| F-02 | Geographic drill-down: State → District → Block | P0 | ✅ Done |
| F-03 | Paginated school listing (12 per page) | P0 | ✅ Done |
| F-04 | School detail page with all metadata | P0 | ✅ Done |
| F-05 | Filter by category (Primary, Secondary, etc.) | P1 | ✅ Done |
| F-06 | Filter by management type (Govt, Private, etc.) | P1 | ✅ Done |
| F-07 | UDISE code display and search | P1 | ✅ Done |

### 4.2 Analytics Dashboard

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-08 | Total schools count (national) | P0 | ✅ Done |
| F-09 | Schools by State — bar chart | P0 | ✅ Done |
| F-10 | Schools by Category — donut chart | P0 | ✅ Done |
| F-11 | Schools by Management — breakdown | P1 | ✅ Done |
| F-12 | Total students / teachers aggregation | P1 | ✅ Done |

### 4.3 State Explorer (Map View)

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-13 | State-wise school distribution with counts | P0 | ✅ Done |
| F-14 | Click state → view all districts | P0 | ✅ Done |
| F-15 | Click district → navigate to filtered search | P1 | ✅ Done |
| F-16 | Quick stats panel (total states, largest, smallest) | P2 | ✅ Done |

### 4.4 Authentication & Authorization

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-17 | User registration (name, email, password) | P0 | ✅ Done |
| F-18 | User login with JWT token | P0 | ✅ Done |
| F-19 | Get current user profile (`/me`) | P1 | ✅ Done |
| F-20 | Role-based access (user / admin) | P0 | ✅ Done |
| F-21 | Admin-only write protection on all mutations | P0 | ✅ Done |

### 4.5 CRUD Operations (Admin Only)

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-22 | Create / Update school records | P1 | ✅ Done |
| F-23 | Student management (CRUD by school) | P1 | ✅ Done |
| F-24 | Teacher management (CRUD by school) | P1 | ✅ Done |

### 4.6 Internationalization (i18n)

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-25 | English language support | P0 | ✅ Done |
| F-26 | Hindi (हिन्दी) language support | P0 | ✅ Done |
| F-27 | Language switcher in navbar | P0 | ✅ Done |
| F-28 | Lazy-loaded translation files | P2 | ✅ Done |

### 4.7 Progressive Web App (PWA)

| ID | Feature | Priority | Status |
|----|---------|----------|--------|
| F-29 | Service worker for offline caching | P1 | ✅ Done |
| F-30 | Installable on mobile home screen | P2 | ✅ Done |
| F-31 | API response caching strategy | P2 | ✅ Done |

---

## 5. Non-Functional Requirements

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| **Performance** | First page load < 3s | Vite bundling, code splitting, lazy-loaded i18n |
| **Scalability** | Handle 1.6M+ documents | MongoDB compound indexes, batch upserts (5K/batch), paginated API |
| **Security** | OWASP top-10 protection | Helmet.js, CORS, rate limiting (200 req/15min), bcrypt (12 rounds), JWT |
| **Responsiveness** | Mobile-first design | CSS Grid/Flexbox, responsive breakpoints |
| **Accessibility** | WCAG 2.1 AA | Semantic HTML, proper label associations, keyboard navigation |
| **SEO** | Search engine optimized | Meta tags, semantic heading hierarchy, descriptive titles |
| **Multilingual** | 2 languages (EN, HI) | react-i18next with HTTP backend lazy loading |

---

## 6. Technology Stack

### 6.1 Backend

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Node.js v22 | Server-side JavaScript |
| Framework | Express.js | HTTP routing and middleware |
| Database | MongoDB | Document store for school data |
| ODM | Mongoose | Schema validation, indexing, queries |
| Authentication | JWT (jsonwebtoken) | Stateless auth tokens |
| Password Hashing | bcryptjs (12 rounds) | Secure password storage |
| Validation | Joi | Request body/query validation |
| CSV Parsing | csv-parse | UDISE+ data import |
| Security | helmet, cors, express-rate-limit | HTTP headers, CORS, DDoS protection |
| Logging | morgan | HTTP request logging |

### 6.2 Frontend

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | React 18 | Component-based UI |
| Build Tool | Vite | Fast dev server & optimized builds |
| Routing | react-router-dom v6 | Client-side routing |
| HTTP Client | Axios | API communication with JWT interceptor |
| Charts | Recharts | Analytics bar & donut charts |
| i18n | react-i18next | Multilingual support |
| PWA | vite-plugin-pwa | Service worker, offline caching |
| Styling | Vanilla CSS | Custom design system with CSS variables |

### 6.3 Design System

```
Color Palette:
  --primary:          #FF6B35 (Saffron)
  --primary-light:    #FF8F65
  --secondary:        #2ECC71 (Indian Green)
  --accent:           #3498DB (Blue)
  --bg-primary:       #0A0E17 (Deep Navy)
  --bg-secondary:     #111827
  --bg-card:          #1A1F2E

Typography:
  --font-heading:     'Outfit' (Google Fonts)
  --font-body:        'Inter' (Google Fonts)

Effects:
  Glassmorphism, tricolor gradient bar, ambient glow
```

---

## 7. System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (React + Vite)             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │ Search   │ │ Detail   │ │ Map View │ │Dashboard│ │
│  │ Page     │ │ Page     │ │ (States) │ │(Charts)│ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └───┬────┘ │
│       │             │            │            │      │
│  ┌────▼─────────────▼────────────▼────────────▼────┐ │
│  │              Axios API Layer (JWT)               │ │
│  └──────────────────┬──────────────────────────────┘ │
└─────────────────────┼───────────────────────────────┘
                      │ HTTP (Vite Proxy :5173 → :5000)
┌─────────────────────▼───────────────────────────────┐
│                  SERVER (Express.js)                 │
│  ┌──────────────────────────────────────────────┐   │
│  │  Middleware: Helmet → CORS → Rate Limit →     │   │
│  │  JSON Parser → Morgan → JWT Auth → Admin Guard│   │
│  └──────────────────┬───────────────────────────┘   │
│  ┌──────────────────▼───────────────────────────┐   │
│  │              API Routes (/api/v1)             │   │
│  │  ┌────────┐ ┌────────┐ ┌─────────┐ ┌───────┐│   │
│  │  │  Auth  │ │Schools │ │Students │ │Teachers││   │
│  │  │/auth/* │ │/schools│ │/students│ │/teacher││   │
│  │  └────────┘ └────────┘ └─────────┘ └───────┘│   │
│  └──────────────────┬───────────────────────────┘   │
└─────────────────────┼───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│              MongoDB (india_schools)                 │
│  ┌────────┐ ┌────────┐ ┌─────────┐ ┌──────────┐    │
│  │ users  │ │schools │ │students │ │ teachers │    │
│  │(auth)  │ │(1.6M+) │ │(by school│ │(by school│    │
│  └────────┘ └────────┘ └─────────┘ └──────────┘    │
│  Indexes: text, compound, category, management      │
└─────────────────────────────────────────────────────┘
```

---

## 8. API Specification

### 8.1 Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/auth/register` | ❌ | Register new user |
| `POST` | `/api/v1/auth/login` | ❌ | Login, returns JWT |
| `GET` | `/api/v1/auth/me` | 🔒 JWT | Get current user |

**Request: Login**
```json
{
  "email": "admin@schools.gov.in",
  "password": "admin123"
}
```

**Response: Login**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "_id": "...", "name": "Platform Admin", "email": "admin@schools.gov.in", "role": "admin" }
  }
}
```

### 8.2 Schools

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/schools` | ❌ | List schools (paginated, filtered) |
| `GET` | `/api/v1/schools/search?q=` | ❌ | Full-text search |
| `GET` | `/api/v1/schools/states` | ❌ | Get all distinct states |
| `GET` | `/api/v1/schools/districts?state=` | ❌ | Get districts for a state |
| `GET` | `/api/v1/schools/blocks?state=&district=` | ❌ | Get blocks for a district |
| `GET` | `/api/v1/schools/analytics` | ❌ | Aggregated statistics |
| `GET` | `/api/v1/schools/nearby?lat=&lng=&radius=` | ❌ | Geospatial search |
| `GET` | `/api/v1/schools/:id` | ❌ | Single school by ID |
| `POST` | `/api/v1/schools` | 🔒 Admin | Create school |
| `PUT` | `/api/v1/schools/:id` | 🔒 Admin | Update school |

**Query Parameters (GET /schools):**
```
?page=1&limit=20&state=KARNATAKA&district=BANGALORE URBAN&block=South&category=Primary&management=Government
```

**Response Shape (all endpoints):**
```json
{
  "success": true,
  "data": [...],
  "total": 1663947,
  "page": 1,
  "limit": 20,
  "pages": 83198
}
```

### 8.3 Students

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/students?school=` | ❌ | List students by school |
| `GET` | `/api/v1/students/:id` | ❌ | Single student |
| `POST` | `/api/v1/students` | 🔒 Admin | Create student |
| `PUT` | `/api/v1/students/:id` | 🔒 Admin | Update student |
| `DELETE` | `/api/v1/students/:id` | 🔒 Admin | Delete student |

### 8.4 Teachers

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/teachers?school=` | ❌ | List teachers by school |
| `GET` | `/api/v1/teachers/:id` | ❌ | Single teacher |
| `POST` | `/api/v1/teachers` | 🔒 Admin | Create teacher |
| `PUT` | `/api/v1/teachers/:id` | 🔒 Admin | Update teacher |
| `DELETE` | `/api/v1/teachers/:id` | 🔒 Admin | Delete teacher |

---

## 9. Database Schema

### 9.1 School Document

```javascript
{
  udiseCode:     String,       // Unique UDISE+ code (indexed)
  name:          String,       // School name (text indexed)
  category:      String,       // Primary, Secondary, Sr. Secondary, etc.
  management:    String,       // Government, Private Unaided, Central Govt, etc.
  schoolType:    String,       // Boys, Girls, Co-educational
  schoolStatus:  String,       // Operational, Closed, Temporarily Closed
  locationType:  String,       // Rural, Urban
  address:       String,
  pincode:       String,
  latitude:      Number,       // Optional (for future geocoding)
  longitude:     Number,       // Optional
  geo: {
    state:       String,       // Required, uppercase (compound indexed)
    district:    String,       // Uppercase
    block:       String,
    village:     String
  },
  cluster:       String,
  totalStudents: Number,
  totalTeachers: Number,
  facilities: {
    library:       Boolean,
    computerLab:   Boolean,
    playground:    Boolean,
    drinkingWater: Boolean,
    electricity:   Boolean,
    internet:      Boolean,
    toiletBoys:    Boolean,
    toiletGirls:   Boolean,
    ramp:          Boolean,
    kitchen:       Boolean
  },
  medium:          [String],
  establishedYear: Number,
  contact: { phone, email, website },
  createdAt:     Date,
  updatedAt:     Date
}
```

**Indexes:**
- `name + geo.district + geo.state` → Text index (full-text search)
- `geo.state + geo.district + geo.block` → Compound index (drill-down)
- `category` → Single field (analytics)
- `management` → Single field (analytics)
- `udiseCode` → Unique index

### 9.2 User Document

```javascript
{
  name:      String,     // Required, max 100 chars
  email:     String,     // Required, unique, lowercase
  password:  String,     // Hashed with bcrypt (12 rounds), select: false
  role:      String,     // "user" | "admin"
  createdAt: Date,
  updatedAt: Date
}
```

### 9.3 Student Document

```javascript
{
  name:         String,
  school:       ObjectId → School,
  dateOfBirth:  Date,
  gender:       "Male" | "Female" | "Other",
  class:        String,
  section:      String,
  rollNumber:   String,
  guardianName: String,
  guardianPhone:String,
  address:      String,
  aadharNumber: String
}
```

### 9.4 Teacher Document

```javascript
{
  name:         String,
  school:       ObjectId → School,
  dateOfBirth:  Date,
  gender:       "Male" | "Female" | "Other",
  qualification:String,
  designation:  String,
  subject:      String,
  joiningDate:  Date,
  phone:        String,
  email:        String,
  aadharNumber: String
}
```

---

## 10. Security Architecture

| Layer | Implementation | Details |
|-------|---------------|---------|
| **HTTP Headers** | Helmet.js | XSS protection, content-type sniffing, frame options |
| **CORS** | cors middleware | Configurable allowed origins |
| **Rate Limiting** | express-rate-limit | 200 requests per 15 minutes per IP |
| **Authentication** | JWT | Signed tokens with configurable expiry |
| **Password Storage** | bcryptjs | 12-round salt hashing |
| **Input Validation** | Joi | Schema-based request validation |
| **Admin Protection** | Custom middleware | Role check on all write endpoints |
| **Error Handling** | Global error handler | Sanitized error responses, no stack traces in production |

---

## 11. Data Pipeline

```
UDISE+ CSV (schools.csv, 336 MB)
         │
         ▼
  ┌─────────────────┐
  │  Seed Script     │   node seed/seedSchools.js
  │  (stream parser) │
  └───────┬─────────┘
          │  csv-parse (stream mode)
          │  5000 records per batch
          ▼
  ┌─────────────────┐
  │  Normalization   │
  │  • Category map  │   "3-Pr. with Up.Pr." → "Primary to Sr. Secondary"
  │  • Management map│   "1-Department of Education" → "Government"
  │  • School type   │   "3-Co-educational" → "Co-educational"
  │  • Status map    │   "0-Operational" → "Operational"
  │  • Location type │   "1-Rural" → "Rural"
  └───────┬─────────┘
          │  bulkWrite (upsert by udiseCode)
          ▼
  ┌─────────────────┐
  │   MongoDB        │
  │   1,663,947 docs │   ~12 minutes for full import
  │   + indexes      │
  └─────────────────┘
```

---

## 12. Frontend Pages

| # | Route | Page | Components |
|---|-------|------|------------|
| 1 | `/` | Search | Search bar, state/district/block filters, school cards grid, pagination |
| 2 | `/school/:id` | School Detail | Full metadata, location hierarchy, facilities checklist, info summary card |
| 3 | `/map` | State Explorer | Ranked state list with bar graphs, district explorer, quick stats |
| 4 | `/dashboard` | Analytics | KPI cards (schools/students/teachers), state bar chart, category donut chart |
| 5 | `/login` | Login | Email/password form, JWT storage |
| 6 | `/register` | Register | Name/email/password form |
| 7 | `/students` | Student Management | List by school, create/edit/delete (admin only) |
| 8 | `/teachers` | Teacher Management | List by school, create/edit/delete (admin only) |

---

## 13. Project Structure

```
school/
├── .env                          # Environment variables
├── .gitignore
├── package.json                  # Root scripts (dev, seed, install:all)
├── PRD.md                        # This document
├── README.md                     # Setup instructions
│
├── server/                       # Backend
│   ├── app.js                    # Express app configuration
│   ├── server.js                 # Entry point (connects DB, starts server)
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js               # JWT verification middleware
│   │   ├── admin.js              # Admin role guard
│   │   └── errorHandler.js       # Global error handler
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.model.js     # User schema
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.routes.js
│   │   │   └── auth.validation.js
│   │   ├── schools/
│   │   │   ├── schools.model.js  # School schema (1.6M docs)
│   │   │   ├── schools.controller.js
│   │   │   ├── schools.routes.js
│   │   │   └── schools.validation.js
│   │   ├── students/
│   │   │   ├── students.model.js
│   │   │   ├── students.controller.js
│   │   │   ├── students.routes.js
│   │   │   └── students.validation.js
│   │   └── teachers/
│   │       ├── teachers.model.js
│   │       ├── teachers.controller.js
│   │       ├── teachers.routes.js
│   │       └── teachers.validation.js
│   ├── seed/
│   │   ├── seedSchools.js        # CSV importer + admin user creator
│   │   └── data/
│   │       └── schools.csv       # UDISE+ data (336 MB, 1.66M records)
│   └── utils/
│       └── ApiResponse.js        # Consistent response shape helper
│
├── client/                       # Frontend
│   ├── index.html                # SEO meta tags, PWA theme-color
│   ├── vite.config.js            # Vite config with PWA plugin + proxy
│   ├── public/
│   │   └── locales/
│   │       ├── en/translation.json  # English strings
│   │       └── hi/translation.json  # Hindi strings
│   └── src/
│       ├── main.jsx              # App entry point
│       ├── App.jsx               # Router + providers
│       ├── i18n.js               # i18next configuration
│       ├── index.css             # Complete design system
│       ├── api/
│       │   └── index.js          # Axios layer with JWT interceptor
│       ├── context/
│       │   └── AuthContext.jsx   # Auth state management
│       ├── components/
│       │   └── Layout/
│       │       └── Navbar.jsx    # Navigation with i18n + auth
│       └── pages/
│           ├── SearchPage.jsx    # Main search + filters
│           ├── SchoolDetail.jsx  # School info page
│           ├── MapPage.jsx       # State explorer
│           ├── Dashboard.jsx     # Analytics charts
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── StudentsPage.jsx  # CRUD
│           └── TeachersPage.jsx  # CRUD
```

---

## 14. Environment Variables

```env
MONGO_URI=mongodb://localhost:27017/india_schools
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
PORT=5000
NODE_ENV=development
```

---

## 15. Setup & Deployment

### Development
```bash
npm run install:all    # Install root + server + client deps
npm run seed           # Import UDISE+ data into MongoDB
npm run dev            # Start backend (:5000) + frontend (:5173)
```

### Production
```bash
cd client && npm run build    # Build React app
# Serve /client/dist as static files
# Use PM2 or Docker for the Express server
# Set NODE_ENV=production
# Use MongoDB Atlas for cloud database
```

---

## 16. Key Metrics

| Metric | Value |
|--------|-------|
| Total schools in database | 1,663,947 |
| Total states/UTs covered | 36 |
| Largest state (by schools) | Uttar Pradesh (300,463) |
| Smallest UT (by schools) | Lakshadweep |
| CSV file size | 336 MB |
| Seed time (full import) | ~12 minutes |
| Batch size for upserts | 5,000 records |
| API rate limit | 200 req / 15 min |
| JWT token expiry | 30 days |
| Password hash rounds | 12 (bcrypt) |

---

## 17. Future Roadmap

### Phase 2 — Enhanced Data
- [ ] Geocode schools using Google/OpenStreetMap APIs (add lat/lng)
- [ ] Import student enrollment & teacher count data
- [ ] Import infrastructure/facility data per school
- [ ] Real-time UDISE+ data sync via API

### Phase 3 — Advanced Features
- [ ] School feedback/rating system (citizen reviews)
- [ ] Comparison tool (compare 2-3 schools side by side)
- [ ] Export reports as PDF/Excel
- [ ] Notification system for data updates
- [ ] Advanced filters (established year range, school type, status)

### Phase 4 — Scale & Deploy
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] MongoDB Atlas + Redis caching layer
- [ ] CDN for static assets
- [ ] Nginx reverse proxy + PM2 cluster mode
- [ ] Performance monitoring (New Relic / Datadog)

### Phase 5 — Mobile & Accessibility
- [ ] React Native mobile app
- [ ] Voice search in regional languages
- [ ] Additional languages: Tamil, Telugu, Bengali, Marathi
- [ ] Screen reader optimization (ARIA labels)
- [ ] Offline-first mode with IndexedDB

---

## 18. Risk & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| MongoDB query slowness at 1.6M docs | High | Compound indexes, pagination, query optimization |
| UDISE+ data format changes | Medium | Flexible seed script with column mapping |
| JWT token theft | High | HTTPS in production, short expiry, httpOnly cookies |
| Rate limiting bypass | Medium | IP-based + user-based rate limiting |
| CSV import OOM crash | Medium | Stream processing + batch upserts (5K/batch) |

---

## 19. Glossary

| Term | Definition |
|------|-----------|
| **UDISE+** | Unified District Information System for Education Plus — India's official school data system |
| **UDISE Code** | Unique 11-digit identifier assigned to every school in India |
| **JWT** | JSON Web Token — stateless authentication mechanism |
| **PWA** | Progressive Web App — installable, offline-capable web application |
| **i18n** | Internationalization — multi-language support |
| **Glassmorphism** | UI design trend using frosted glass transparency effects |
| **Compound Index** | MongoDB index on multiple fields for optimized queries |
| **Upsert** | Insert if new, update if exists (based on unique key) |

---

> **Document generated for the India Government Schools Platform v1.0.0**
> Built with ❤️ for Indian Education 🇮🇳
