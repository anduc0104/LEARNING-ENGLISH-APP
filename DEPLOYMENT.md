# Local Deployment

## Docker

```bash
docker compose up -d --build
```

Open:

- Frontend: http://localhost:3000
- Backend health: http://localhost:5000/health

Seeded accounts:

- User: `demo@example.com` / `demo123`
- Admin: `admin@example.com` / `admin123`

## Development

Backend:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```
