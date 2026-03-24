# CloudComp

**[English](README.en.md)** | **[Bahasa Indonesia](README.id.md)**

A cloud computing demo app with user management, blog posts, and email verification.

## Table of Contents

- [Architecture](#architecture)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Firebase Console Configuration](#firebase-console-configuration)
- [Firebase Service Account (for User Deletion)](#firebase-service-account-for-user-deletion)
- [Development](#development)
- [Deployment](#deployment)

## Architecture

- **Frontend**: React 19 + Vite + TailwindCSS + DaisyUI
- **Backend**: Hono on Cloudflare Workers
- **Database**: Firebase Realtime Database
- **Auth**: Firebase Authentication (email/password with email verification)
- **Infrastructure**: SST (Serverless Stack) deploying to Cloudflare
- **Domain**: `module-2.mwyndham.dev`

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

## Firebase Console Configuration

### Authorized Domains

For email verification to work, add your deployment domain to the authorized domains list:

1. Go to **Firebase Console** > **Authentication** > **Settings** > **Authorized domains**
2. Add `module-2.mwyndham.dev`

### Email Templates

To customize the verification email button color and styling:

1. Go to **Firebase Console** > **Authentication** > **Templates**
2. Edit the **Email address verification** template

## Firebase Service Account (for User Deletion)

The server uses a Firebase service account to delete users from Firebase Auth via the Identity Toolkit REST API. The service account JSON is stored in Cloudflare KV.

### Generate the Service Account Key

1. Go to **Firebase Console** > **Project Settings** > **Service Accounts**
2. Click **"Generate new private key"** — this downloads a JSON file

### Store in Cloudflare KV

After deploying (see below), store the service account in the `Secrets` KV namespace:

**Option A: Via Wrangler CLI**
```bash
# Get the KV namespace ID from the Cloudflare dashboard or SST output
npx wrangler kv key put "FIREBASE_SERVICE_ACCOUNT" --path path/to/serviceAccountKey.json --namespace-id <NAMESPACE_ID>
```

**Option B: Via Cloudflare Dashboard**
1. Go to **Cloudflare Dashboard** > **Workers & Pages** > **KV**
2. Select the **Secrets** namespace (created by SST)
3. Click **Add entry**
4. Key: `FIREBASE_SERVICE_ACCOUNT`
5. Value: paste the entire contents of the service account JSON file

## Development

```bash
cd client && npm run dev
```

To run with the full SST stack (server + client):

```bash
npx sst dev
```

## Deployment

Deploy to Cloudflare Workers via SST:

```bash
# Build the client first
cd client && npm run build && cd ..

# Deploy
npx sst deploy --stage production
```

This provisions:
- A **Cloudflare Worker** serving the Hono API and static assets
- A **Cloudflare KV namespace** (`Secrets`) for storing the Firebase service account
- DNS configuration for `module-2.mwyndham.dev`
