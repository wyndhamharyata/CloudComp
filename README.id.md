# CloudComp

**[English](README.en.md)** | **[Bahasa Indonesia](README.id.md)**

Aplikasi demo cloud computing dengan user management, blog post, dan email verification.

## Daftar Isi

- [Architecture](#architecture)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Konfigurasi Firebase Console](#konfigurasi-firebase-console)
- [Service Account Firebase (untuk Delete User)](#service-account-firebase-untuk-delete-user)
- [Development](#development)
- [Deployment](#deployment)

## Architecture

- **Frontend**: React 19 + Vite + TailwindCSS + DaisyUI
- **Backend**: Hono di Cloudflare Workers
- **Database**: Firebase Realtime Database
- **Auth**: Firebase Authentication (email/password dengan email verification)
- **Infrastructure**: SST (Serverless Stack) deploy ke Cloudflare
- **Domain**: `module-2.mwyndham.dev`

## Setup

```bash
./setup.sh
```

Script ini akan:
1. Membuat `client/.env` dari template (jika belum ada)
2. Install dependency npm
3. Install pre-commit hook

## Environment Variables

Copy `client/.env.example` ke `client/.env` dan isi dengan credential Firebase:

| Variable | Deskripsi |
|----------|-----------|
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Domain Firebase Auth |
| `VITE_FIREBASE_PROJECT_ID` | ID project Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID Firebase messaging |
| `VITE_FIREBASE_APP_ID` | App ID Firebase |
| `VITE_FIREBASE_MEASUREMENT_ID` | Measurement ID Firebase |
| `VITE_FIREBASE_DATABASE_URL` | URL Firebase Realtime Database |

## Konfigurasi Firebase Console

### Authorized Domains

Agar email verification berfungsi, tambahkan domain deployment ke daftar authorized domains:

1. Buka **Firebase Console** > **Authentication** > **Settings** > **Authorized domains**
2. Tambahkan `module-2.mwyndham.dev`

### Email Templates

Untuk customize warna tombol dan tampilan email verification:

1. Buka **Firebase Console** > **Authentication** > **Templates**
2. Edit template **Email address verification**

## Service Account Firebase (untuk Delete User)

Server menggunakan service account Firebase untuk delete user dari Firebase Auth melalui Identity Toolkit REST API. JSON service account disimpan di Cloudflare KV.

### Generate Service Account Key

1. Buka **Firebase Console** > **Project Settings** > **Service Accounts**
2. Klik **"Generate new private key"** — file JSON akan ter-download

### Simpan di Cloudflare KV

Setelah deploy (lihat di bawah), simpan service account di KV namespace `Secrets`:

**Opsi A: Via Wrangler CLI**
```bash
# Dapatkan namespace ID dari Cloudflare dashboard atau output SST
npx wrangler kv key put "FIREBASE_SERVICE_ACCOUNT" --path path/to/serviceAccountKey.json --namespace-id <NAMESPACE_ID>
```

**Opsi B: Via Cloudflare Dashboard**
1. Buka **Cloudflare Dashboard** > **Workers & Pages** > **KV**
2. Pilih namespace **Secrets** (dibuat oleh SST)
3. Klik **Add entry**
4. Key: `FIREBASE_SERVICE_ACCOUNT`
5. Value: paste seluruh isi file JSON service account

## Development

```bash
cd client && npm run dev
```

Untuk menjalankan dengan full SST stack (server + client):

```bash
npx sst dev
```

## Deployment

Deploy ke Cloudflare Workers via SST:

```bash
# Build client terlebih dahulu
cd client && npm run build && cd ..

# Deploy
npx sst deploy --stage production
```

Ini akan menyediakan:
- **Cloudflare Worker** yang serve Hono API dan static assets
- **Cloudflare KV namespace** (`Secrets`) untuk menyimpan service account Firebase
- Konfigurasi DNS untuk `module-2.mwyndham.dev`
