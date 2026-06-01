# DBM CallTrack CRM

Full-stack telecalling CRM with Exotel integration.

## Demo Credentials
- Admin: admin@dbm.com / admin123
- Meta Worker: meta@dbm.com / meta123
- Telecaller: ID: TC001, Company#: 09513886363, Pass: ravi123

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env  # fill in your values
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deploy

### Backend → Railway
1. Push to GitHub
2. New project on railway.app → Deploy from GitHub
3. Select backend folder
4. Add environment variables from .env

### Frontend → Vercel
1. New project on vercel.com → Import from GitHub
2. Select frontend folder
3. Add VITE_API_URL=https://your-railway-backend-url.railway.app/api
4. Deploy

## Exotel Webhook
Set webhook URL in Exotel → Apps → Landing Flow → Passthru:
`https://your-railway-url.railway.app/api/webhook/exotel`
