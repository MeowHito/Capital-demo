# MJU Student Welfare & Scholarship System

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.
2. Copy `frontend/.env.local.example` to `frontend/.env.local`.
3. Start PostgreSQL, then run:

```powershell
cd backend
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Backend runs on `http://localhost:4000`; frontend runs on `http://localhost:3000`.

Seed credentials: `student@mju.ac.th / password123`, `admin@mju.ac.th / password123`.
