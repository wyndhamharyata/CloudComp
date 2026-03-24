# CloudComp

**[English](README.en.md)** | **[Bahasa Indonesia](README.id.md)**

Aplikasi demo cloud computing dengan manajemen pengguna, blog post, dan verifikasi email.

## Daftar Isi

- [Arsitektur](#arsitektur)
- [Instalasi](#instalasi)
- [Variabel Lingkungan](#variabel-lingkungan)
- [Konfigurasi Firebase Console](#konfigurasi-firebase-console)
- [Service Account Firebase (untuk Hapus User)](#service-account-firebase-untuk-hapus-user)
- [Pengembangan](#pengembangan)
- [Deployment](#deployment)

## Arsitektur

- **Frontend**: React 19 + Vite + TailwindCSS + DaisyUI
- **Backend**: Hono di Cloudflare Workers
- **Database**: Firebase Realtime Database
- **Autentikasi**: Firebase Authentication (email/password dengan verifikasi email)
- **Infrastruktur**: SST (Serverless Stack) deploy ke Cloudflare
- **Domain**: `module-2.mwyndham.dev`

## Instalasi

```bash
./setup.sh
```

Script ini akan:
1. Membuat `client/.env` dari template (jika belum ada)
2. Menginstall dependensi npm
3. Menginstall pre-commit hook

## Variabel Lingkungan

Salin `client/.env.example` ke `client/.env` dan isi dengan kredensial Firebase:

| Variabel | Deskripsi |
|----------|-----------|
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Domain Firebase Auth |
| `VITE_FIREBASE_PROJECT_ID` | ID project Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket storage Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID pengirim Firebase messaging |
| `VITE_FIREBASE_APP_ID` | ID aplikasi Firebase |
| `VITE_FIREBASE_MEASUREMENT_ID` | ID measurement Firebase |
| `VITE_FIREBASE_DATABASE_URL` | URL Firebase Realtime Database |

## Konfigurasi Firebase Console

### Domain yang Diizinkan

Agar verifikasi email berfungsi, tambahkan domain deployment ke daftar domain yang diizinkan:

1. Buka **Firebase Console** > **Authentication** > **Settings** > **Authorized domains**
2. Tambahkan `module-2.mwyndham.dev`

### Template Email

Untuk menyesuaikan warna tombol dan tampilan email verifikasi:

1. Buka **Firebase Console** > **Authentication** > **Templates**
2. Edit template **Email address verification**

## Service Account Firebase (untuk Hapus User)

Server menggunakan service account Firebase untuk menghapus user dari Firebase Auth melalui Identity Toolkit REST API. JSON service account disimpan di Cloudflare KV.

### Buat Service Account Key

1. Buka **Firebase Console** > **Project Settings** > **Service Accounts**
2. Klik **"Generate new private key"** — file JSON akan terunduh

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

## Pengembangan

```bash
cd client && npm run dev
```

Untuk menjalankan dengan stack SST lengkap (server + client):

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
- **Cloudflare Worker** yang melayani API Hono dan aset statis
- **Cloudflare KV namespace** (`Secrets`) untuk menyimpan service account Firebase
- Konfigurasi DNS untuk `module-2.mwyndham.dev`
