# 🇮🇳 India Government Schools Platform

National directory and management system for government schools in India, powered by UDISE+ data.

## Quick Start

### Prerequisites
- **Node.js** v18+ ✅ (you have v22.13.1)
- **MongoDB** — choose one option below:

#### Option A: MongoDB Atlas (Free Cloud — Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account
2. Create a free **M0 Cluster** (select any region)
3. Create a database user (username + password)
4. In "Network Access", click **Add IP Address** → **Allow Access from Anywhere**
5. Click **Connect** → **Drivers** → Copy the connection string
6. Update `.env` file:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/india_schools?retryWrites=true&w=majority
   ```

#### Option B: MongoDB Local
1. [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Install and start the `mongod` service
3. `.env` already has the right URI: `mongodb://localhost:27017/india_schools`

### Setup & Run
```bash
# 1. Install all dependencies (already done)
npm run install:all

# 2. Seed the database (run after MongoDB is connected)
npm run seed

# 3. Start the full app (backend + frontend)
npm run dev
```

### Access
| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api/v1 |
| Health Check | http://localhost:5000/api/v1/health |

### Default Admin
- **Email**: `admin@schools.gov.in`
- **Password**: `admin123`

## Project Structure
```
school/
├── server/           # Express API
│   ├── config/       # DB connection
│   ├── middleware/    # JWT auth, admin guard, error handler
│   ├── modules/
│   │   ├── auth/     # Register, login, JWT
│   │   ├── schools/  # CRUD + search + geo + analytics
│   │   ├── students/ # CRUD
│   │   └── teachers/ # CRUD
│   ├── seed/         # UDISE+ CSV importer + sample data
│   └── utils/        # API response helper
├── client/           # React + Vite
│   ├── public/locales/  # EN + HI translations
│   └── src/
│       ├── api/      # Axios API layer
│       ├── components/
│       ├── context/  # Auth context
│       └── pages/    # 8 pages
└── .env              # Environment variables
```

## Tech Stack
- **Backend**: Node.js, Express, Mongoose, JWT, Joi, csv-parse
- **Frontend**: React, Vite, Leaflet.js, Recharts, react-i18next
- **Database**: MongoDB with GeoJSON 2dsphere + text indexes
- **PWA**: vite-plugin-pwa with service worker caching
