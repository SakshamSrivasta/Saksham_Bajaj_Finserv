# SRM BFHL

## 1. Project Description

This project is a full-stack implementation of the SRM BFHL challenge with:
- A Node.js + Express API exposing `POST /bfhl`
- A React + Vite frontend to submit edge data and visualize results

## 2. Local Development

Run backend:

```bash
cd api && npm install && npm run dev
```

Runs on port 3001.

Run frontend:

```bash
cd frontend && npm install && npm run dev
```

Runs on port 5173.

## 3. Fill In Your Details

Open `api/routes/bfhl.js` and replace these constants at the top:
- `USER_ID`
- `EMAIL_ID`
- `ROLL_NUMBER`

## 4. Deploy API To Vercel

```bash
cd api && vercel --prod
```

## 5. Set Frontend Environment Variable

In the Vercel frontend project settings, add:

```env
VITE_API_URL=https://your-api.vercel.app
```

## 6. Deploy Frontend To Vercel

```bash
cd frontend && vercel --prod
```