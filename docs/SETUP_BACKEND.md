# Backend Setup Guide

## Overview

DevPulse now uses a **backend server** to:
- Secure Firebase credentials (not exposed to browser)
- Manage user sessions
- Aggregate and compute statistics
- Serve the API to the frontend

This guide walks through setting up the backend locally.

---

## Prerequisites

- Node.js 18+ (download from [nodejs.org](https://nodejs.org))
- A Firebase project with Firestore database
- The DevPulse repository cloned locally

---

## Step 1: Create Firebase Service Account

The backend needs Firebase Admin credentials to access Firestore securely.

### 1.1 Go to Firebase Console

1. Open [console.firebase.google.com](https://console.firebase.google.com)
2. Select your project (or create a new one)
3. Go to **Project Settings** (gear icon, top-right)

### 1.2 Create Service Account

1. Click the **Service Accounts** tab
2. Select **Node.js** as the language
3. Click **Generate new private key**
4. Save the JSON file (keep it secure!)

The JSON file contains:
- `project_id`
- `private_key`
- `client_email`

### 1.3 Enable Firestore API

1. In Firebase Console, go to **Firestore Database**
2. If not already created, click **Create Database**
3. Set to **Production mode** (security rules will restrict access)
4. Create the database in any region

---

## Step 2: Configure Backend .env

### 2.1 Copy the example file

```bash
cd server
cp .env.example .env
```

### 2.2 Edit `server/.env`

Open the file and fill in the values from your Firebase service account JSON:

```env
# From your Firebase service account JSON file:
FIREBASE_PROJECT_ID=your-project-id-here
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Keep this as default
FIREBASE_COLLECTION=devpulse_commands

# Server configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Important**: The `FIREBASE_PRIVATE_KEY` should be a single line with `\n` escaped. When you copy from the JSON file, it looks like:

```
"private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC..."
```

Copy the entire value including the quotes, then paste into `.env`.

### 2.3 Install backend dependencies

```bash
npm install
```

---

## Step 3: Configure Frontend

The frontend no longer stores Firebase credentials. Update `.env` in the root directory:

```env
# Frontend config (no Firebase keys needed here anymore!)
VITE_API_URL=http://localhost:3001
```

---

## Step 4: Run Development Servers

You have two options:

### Option A: Run Both Servers Together (Recommended)

```bash
# From project root
npm run dev
```

This command:
- Starts the **frontend** at `http://localhost:5173`
- Starts the **backend** at `http://localhost:3001`
- Proxies `/api/*` requests to the backend

### Option B: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```

---

## Step 5: Test the Setup

### 5.1 Check Backend Health

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "environment": "development"
}
```

### 5.2 Login in the App

1. Open `http://localhost:5173`
2. Enter any email (e.g., `user@example.com`)
3. Click "Continue with Email"
4. You should see the dashboard

### 5.3 Check API Response

```bash
curl -b "devpulse_session=SOME_SESSION_ID" http://localhost:3001/api/logs
```

Expected response includes logs, stats, dailyActivity, toolUsage.

---

## Troubleshooting

### "FIREBASE_PROJECT_ID not set in .env"

**Solution**: Make sure you created `server/.env` and filled in the values correctly.

### "PERMISSION_DENIED: Firestore security rules are blocking reads"

**Solution**: Your Firestore security rules are too restrictive. For development, set:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /devpulse_commands/{document=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

Then re-deploy rules in Firebase Console.

### "Could not connect to localhost:3001"

**Solution**:
1. Make sure backend is running (`npm run dev` in server directory)
2. Check that port 3001 is not in use: `lsof -i :3001`
3. Try restarting the backend server

### "Invalid private key format"

**Solution**: Make sure the FIREBASE_PRIVATE_KEY includes the full key with `-----BEGIN` and `-----END` markers, and all `\n` are properly escaped.

---

## Security Notes

- **Never commit** `server/.env` to git
- **Never share** the Firebase private key
- The `server/.env` file is listed in `.gitignore` for safety
- In production, use environment variables from your hosting platform (e.g., Vercel, Railway)

---

## Next Steps

1. ✅ Backend setup complete
2. 🔄 Frontend now uses backend API (no more Firebase web keys)
3. 🔐 Sessions managed securely
4. 📊 Data aggregated server-side

Ready to move to **Step 2: Error Boundaries**?

See [STEP_2_ERROR_BOUNDARIES.md](./STEP_2_ERROR_BOUNDARIES.md)
