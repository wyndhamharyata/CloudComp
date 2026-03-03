# CloudComp

## Setup

```bash
./setup.sh
```

This will:
1. Create `client/.env` from the template (if it doesn't exist)
2. Install npm dependencies
3. Install the pre-commit hook

## Environment Variables

Copy `client/.env.example` to `client/.env` and fill in your Firebase credentials:

| Variable | Description |
|----------|-------------|
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase measurement ID |
| `VITE_FIREBASE_DATABASE_URL` | Firebase Realtime Database URL |

## Development

```bash
cd client && npm run dev
```
