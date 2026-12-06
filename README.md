# PKAI — PROJEK KYBORD AI

Keyboard Android sungguhan (InputMethodService) dengan asisten AI di dalamnya.
Tanya soal, terjemahkan, rangkum, dan perbaiki kalimat langsung dari WhatsApp, Telegram,
Chrome, Google, dan aplikasi lain tanpa berpindah aplikasi.

| | |
|---|---|
| Nama | PKAI (PROJEK KYBORD AI) |
| Versi | 1.0 |
| Package | `id.pkai.keyboard` |
| PIN masuk | `2026` |
| Android | 8.0 (API 26) ke atas |
| AI | OpenAI Responses API lewat backend Node.js |

---

## Isi project

```
PKAI-ANDROID/
├── .github/workflows/build-apk.yml   ← build APK otomatis di GitHub
├── app/                              ← aplikasi Android (Kotlin)
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/id/pkai/keyboard/
│       │   ├── ime/PkaiKeyboardService.kt   ← KEYBOARD (InputMethodService)
│       │   ├── ui/  PinActivity, MainActivity, StatusActivity,
│       │   │        SettingsActivity, InfoActivity, BaseActivity
│       │   └── data/ ApiClient, Prefs, KeyboardStatus, Bg
│       └── res/  layout, drawable, values, xml/method.xml,
│                 raw/menu_bg.mp4 (video menu), drawable-nodpi/pkai_logo.png (logo)
├── backend/                          ← server Node.js (OpenAI)
│   ├── server.js   (GET /health, POST /api/ask)
│   ├── test.js     (uji otomatis)
│   ├── package.json
│   └── .env.example
├── render.yaml                       ← konfigurasi deploy Render (opsional)
├── build.gradle.kts, settings.gradle.kts, gradle.properties
├── gradlew, gradle/wrapper/          ← Gradle 8.11.1
└── README.md
```

Gambaran alurnya:

```
[Keyboard PKAI di HP] --POST /api/ask--> [Backend Node.js] --Responses API--> [OpenAI]
                      <---- jawaban ----                   <----------------
```

API key OpenAI **hanya** ada di backend. APK tidak berisi API key.

---

## LANGKAH 1 — Buat repository GitHub (dari HP)

1. Buka **github.com** di Chrome HP, login atau daftar akun.
2. Ketuk ikon **+** (kanan atas) → **New repository**.
3. Isi **Repository name**: `pkai`.
4. Pilih **Public** atau **Private** (keduanya bisa).
5. Ketuk **Create repository**.

---

## LANGKAH 2 — Upload project

Pilih **salah satu** cara.

### Cara A (paling mudah di HP): upload ZIP apa adanya

Dengan cara ini Anda tidak perlu mengekstrak ZIP. GitHub Actions akan mengekstraknya sendiri.

1. Di halaman repository, ketuk **Add file → Upload files**
   (jika tidak terlihat, ketuk link **"uploading an existing file"**).
2. Pilih file **`PKAI-ANDROID.zip`**. Jangan ganti namanya.
3. Ketuk **Commit changes**.
4. Sekarang buat file workflow: ketuk **Add file → Create new file**.
5. Di kolom nama file ketik persis: `.github/workflows/build-apk.yml`
6. Buka file `.github/workflows/build-apk.yml` dari ZIP memakai **Acode**
   (atau salin dari bagian [Lampiran: isi workflow](#lampiran-isi-file-workflow) di bawah),
   salin semua isinya, lalu tempel di GitHub.
7. Ketuk **Commit changes**.

Build langsung berjalan. Pada build pertama, workflow mengekstrak ZIP lalu menyimpan
seluruh isi project ke repository secara otomatis (dibutuhkan untuk deploy backend di Langkah 6).

### Cara B: upload isi yang sudah diekstrak

1. Ekstrak `PKAI-ANDROID.zip` dengan ZArchiver / file manager.
2. Upload **isi** folder `PKAI-ANDROID` (bukan foldernya) ke repository, termasuk folder `.github`.
   Di HP, upload banyak folder sekaligus sering gagal; jika begitu gunakan Cara A.

---

## LANGKAH 3 — Jalankan GitHub Actions

1. Buka tab **Actions** di repository.
2. Jika muncul tombol **"I understand my workflows, go ahead and enable them"**, ketuk tombol itu.
3. Pilih workflow **Build APK PKAI**.
4. Build otomatis berjalan setiap ada perubahan. Untuk menjalankan manual:
   ketuk **Run workflow → Run workflow**.
5. Tunggu sekitar 5–10 menit sampai ikon berubah menjadi centang hijau ✅.

Jika ikon merah ❌, ketuk build tersebut → ketuk langkah yang merah untuk melihat pesan error.

---

## LANGKAH 4 — Unduh APK

1. Di tab **Actions**, ketuk build terakhir yang berhasil ✅.
2. Gulir ke bawah ke bagian **Artifacts**.
3. Ketuk **PKAI-APK** untuk mengunduh (harus login GitHub).
4. File yang terunduh berbentuk ZIP. Ekstrak dengan ZArchiver / file manager.
   Di dalamnya ada **`PKAI-v1.0.apk`**.

---

## LANGKAH 5 — Pasang APK di Android

1. Ketuk file `PKAI-v1.0.apk`.
2. Jika muncul peringatan "Instal aplikasi tidak dikenal", ketuk **Setelan** lalu aktifkan
   **Izinkan dari sumber ini** untuk file manager/Chrome Anda, lalu kembali.
3. Ketuk **Instal**. Jika Play Protect memberi peringatan, ketuk **Detail lainnya → Tetap instal**
   (wajar untuk APK yang Anda build sendiri).
4. Buka **PKAI** dan masukkan PIN **2026**.

> APK ini adalah build *debug* yang ditandatangani kunci debug GitHub Actions.
> Jika nanti memasang versi baru dari build lain dan muncul "aplikasi tidak terpasang",
> hapus PKAI versi lama terlebih dahulu.

---

## LANGKAH 6 — Aktifkan PKAI sebagai keyboard

1. Di dashboard PKAI ketuk **Aktifkan Keyboard PKAI**.
2. Nyalakan **PKAI Keyboard**. Android akan menampilkan peringatan standar bahwa keyboard
   dapat membaca ketikan. Peringatan ini muncul untuk SEMUA keyboard pihak ketiga. Ketuk **OK**.
3. Kembali ke PKAI, ketuk **Pilih Keyboard**, pilih **PKAI Keyboard**.
4. Status di dashboard berubah menjadi **"Keyboard: Aktif & sedang dipakai"**.

Jalur manual (nama menu bisa sedikit berbeda tiap merek HP):
**Setelan → Sistem → Bahasa & masukan → Keyboard layar → Kelola keyboard → PKAI Keyboard**.

---

## LANGKAH 7 — Buat API key OpenAI

1. Buka **platform.openai.com** dan login.
2. Buka menu **Billing** dan isi saldo (API OpenAI berbayar sesuai pemakaian, terpisah dari ChatGPT Plus).
3. Buka **API keys** (platform.openai.com/api-keys) → **Create new secret key**.
4. Salin key (diawali `sk-...`). Key hanya ditampilkan sekali; simpan di tempat aman.
5. **Jangan pernah** menaruh API key di aplikasi Android atau mengunggahnya ke GitHub.

### Tentang model

- Model default backend adalah **`gpt-5.4-mini`** (tercantum di dokumentasi model resmi OpenAI dan
  mendukung Responses API).
- Ganti model lewat environment variable **`OPENAI_MODEL`** di server.
- Model yang bisa dipakai tergantung akun Anda. Halaman **STATUS AI** di aplikasi memeriksa
  apakah model benar-benar tersedia untuk API key Anda (lewat `GET /health?check=1`).
- Nama model yang tampil di aplikasi berasal dari server: dari konfigurasi saat cek status,
  dan dari respons OpenAI (`response.model`) setelah menjawab pertanyaan.

---

## LANGKAH 8 — Deploy backend (Render, gratis)

1. Buka **render.com** → daftar/login dengan akun GitHub.
2. Ketuk **New + → Web Service**.
3. Pilih repository `pkai` Anda (izinkan akses Render ke repository jika diminta).
4. Isi pengaturan:
   - **Name**: `pkai-backend`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Di bagian **Environment Variables**, tambahkan:

   | Key | Value |
   |---|---|
   | `OPENAI_API_KEY` | key `sk-...` Anda |
   | `OPENAI_MODEL` | `gpt-5.4-mini` |
   | `PKAI_TOKEN` | (opsional) kata rahasia buatan Anda, mis. `pkai-rahasia-123` |

6. Ketuk **Create Web Service**. Tunggu sampai status **Live**.
7. Salin URL di bagian atas, contoh: `https://pkai-backend-xxxx.onrender.com`.
8. Uji di Chrome: buka `https://pkai-backend-xxxx.onrender.com/health`.
   Anda akan melihat teks berisi `"status":"ok"`.
   (Jika memakai `PKAI_TOKEN`, halaman ini menampilkan error token; itu normal.
   Buka alamat utama `https://pkai-backend-xxxx.onrender.com/` saja untuk cek server hidup.)

> Paket gratis Render "tidur" setelah 15 menit tidak dipakai. Permintaan pertama setelah tidur
> bisa butuh ±1 menit. Aplikasi PKAI sudah menunggu hingga 90 detik.

**Penting:** `PKAI_TOKEN` sangat disarankan. Tanpanya, siapa pun yang tahu URL server Anda bisa
memakai saldo OpenAI Anda.

Hosting lain (Railway, Fly.io, VPS) juga bisa: cukup jalankan `npm install` lalu `npm start`
di folder `backend` dengan Node.js 22+ dan environment variable yang sama.

---

## LANGKAH 9 — Masukkan URL backend ke aplikasi

1. Buka PKAI → **Pengaturan**.
2. Isi **URL Backend** dengan URL dari Render, contoh `https://pkai-backend-xxxx.onrender.com`
   (tanpa `/` di akhir dan tanpa `/api/ask`).
3. Jika Anda mengisi `PKAI_TOKEN` di server, isi **Token Aplikasi** dengan nilai yang sama.
4. Ketuk **Tes Koneksi**. Hasil yang benar: `✓ Backend terhubung`, model, dan "Model tersedia: ya".
5. Ketuk **Simpan**, kembali ke dashboard, lalu ketuk **AKTIF AI**.

---

## Cara memakai keyboard

1. Buka WhatsApp/Telegram/Chrome, ketuk kolom teks. Keyboard PKAI muncul.
2. Ketik biasa: huruf, angka, `?123` untuk simbol, ⇧ shift (ketuk 2× = kapital terus),
   ⌫ hapus (tahan = hapus terus), spasi (tahan = ganti keyboard), enter.
3. Ketuk **✦ AI** di bilah atas (atau tombol **AI** di baris bawah) untuk membuka panel AI.
4. Pilih mode: **Jawab**, **Terjemah**, **Rangkum**, **Perbaiki**, **Koding**.
5. Ketik pertanyaan. Selama panel AI terbuka, ketikan masuk ke **kolom pertanyaan**, bukan ke chat.
   Atau ketuk **Ambil Teks** untuk mengambil teks dari kolom aplikasi (teks terpilih atau sebelum kursor).
6. Ketuk **Tanya AI** (atau enter). Jawaban muncul di area hasil. Saat menunggu, tombol berubah jadi **Batal**.
7. Ketuk **Masukkan Jawaban** untuk menempelkan jawaban ke kolom chat.
8. Ketuk **✦ AI** lagi untuk kembali mengetik ke aplikasi.

**HENTIKAN AI** di dashboard langsung membatalkan permintaan yang sedang berjalan dan mematikan
fitur AI. Keyboard dasar tetap berfungsi normal.

---

## API backend

### `GET /health`
Opsional `?check=1` untuk memeriksa ketersediaan model ke OpenAI (hasil disimpan 5 menit).

```json
{
  "status": "ok",
  "model": "gpt-5.4-mini",
  "apiKeyConfigured": true,
  "tokenRequired": true,
  "modelAvailable": true,
  "modelCheckError": "",
  "time": "2026-12-05T15:59:26.114Z"
}
```

### `POST /api/ask`
Header: `Content-Type: application/json`, dan `X-PKAI-Token: <token>` bila `PKAI_TOKEN` diatur.

```json
{ "question": "Jelaskan fotosintesis", "mode": "jawab" }
```
`mode`: `jawab` | `terjemah` | `rangkum` | `perbaiki` | `kode`

Berhasil (200):
```json
{ "answer": "Fotosintesis adalah ...", "model": "gpt-5.4-mini-2026-03-17", "mode": "jawab" }
```
Gagal: `{ "error": "pesan dalam bahasa Indonesia" }` dengan kode 400 / 401 / 404 / 413 / 429 / 502 / 503.

Server memakai `client.responses.create()` dari SDK resmi `openai` (Responses API) dengan
`store: false`, batas 4000 karakter per pertanyaan, dan pembatas 20 permintaan/menit per IP.

### Menjalankan backend di komputer (opsional)
```bash
cd backend
cp .env.example .env      # lalu isi OPENAI_API_KEY
npm install
npm test                  # uji tanpa memanggil OpenAI
node --env-file=.env server.js
```
Untuk mencoba dari HP di jaringan Wi-Fi yang sama, isi URL `http://IP-KOMPUTER:3000` di Pengaturan.

---

## Masalah umum

| Pesan | Solusi |
|---|---|
| Build Actions gagal: `gradlew tidak ditemukan` | ZIP belum di root repository atau namanya bukan `PKAI-ANDROID.zip`. |
| Server terlalu lama merespons | Server gratis sedang bangun. Tunggu 1 menit lalu coba lagi. |
| Token aplikasi salah | Samakan Token Aplikasi di PKAI dengan `PKAI_TOKEN` di Render. |
| API key OpenAI tidak valid | Periksa `OPENAI_API_KEY` di Render lalu deploy ulang. |
| Kuota/saldo OpenAI habis | Isi saldo di platform.openai.com → Billing. |
| Model tidak tersedia | Ganti `OPENAI_MODEL` ke model yang tersedia untuk akun Anda. |
| AI sedang nonaktif | Buka PKAI → tekan **AKTIF AI**. |
| Keyboard tidak muncul di daftar | Pastikan APK terpasang, lalu buka Setelan → Kelola keyboard. |

---

## Catatan teknis

- Kotlin 2.0.21, Android Gradle Plugin 8.7.3, Gradle 8.11.1, compileSdk/targetSdk 35, minSdk 26, JDK 17.
- Tanpa library AndroidX: hanya framework Android + Kotlin stdlib, sehingga APK kecil.
- Keyboard didaftarkan di `AndroidManifest.xml` sebagai service dengan izin
  `android.permission.BIND_INPUT_METHOD`, intent `android.view.InputMethod`, dan `res/xml/method.xml`.
- Ketikan biasa **tidak** dikirim ke server. Hanya teks di kolom pertanyaan yang dikirim saat
  menekan **Tanya AI**.
- `usesCleartextTraffic` diaktifkan agar backend lokal `http://` bisa dipakai untuk uji coba.
  Untuk pemakaian sehari-hari gunakan URL `https://`.
- Logo & launcher icon memakai gambar karakter yang disediakan pemilik project
  (`res/drawable-nodpi/pkai_logo.png` dan `res/mipmap-*/ic_launcher_foreground.png`).
  Karakter tersebut milik pemegang hak ciptanya; gunakan untuk pemakaian pribadi dan jangan
  mempublikasikan APK ke Play Store dengan gambar ini tanpa izin.

## Video background menu utama

- File: `app/src/main/res/raw/menu_bg.mp4` (H.264 1280×720, 30 fps, audio AAC stereo, ±20 detik).
- Kode: `ui/VideoBackground.kt` (MediaPlayer + TextureView) dipanggil dari `MainActivity`.
- Diputar otomatis saat masuk menu utama, berulang tanpa henti, dengan suara (tanpa tombol mute).
- Tampil fullscreen di belakang semua tombol dengan *center-crop* (tidak gepeng), plus overlay gelap
  (`drawable/bg_video_overlay.xml`) agar teks tetap terbaca.
- `onPause` → video & suara berhenti (tombol Home, pindah aplikasi, layar mati, keluar aplikasi).
  `onStop` → player dilepas untuk membebaskan decoder dan RAM. `onResume` → diputar lagi otomatis
  dari posisi terakhir.
- Video juga berhenti saat membuka halaman lain di dalam PKAI (Status, Pengaturan, dll.) dan lanjut
  ketika kembali ke menu utama.
- Saat ada telepon masuk atau aplikasi lain mengambil audio, video dijeda sementara oleh sistem audio focus.
- Untuk mengganti video: timpa `menu_bg.mp4` dengan MP4 lain (H.264 + AAC, nama file tetap huruf kecil).

---

## Lampiran: isi file workflow

Untuk Cara A, buat file `.github/workflows/build-apk.yml` dan tempel isi berikut
(sama persis dengan file di dalam ZIP):

```yaml
name: Build APK PKAI

on:
  push:
    branches: [ main, master ]
  pull_request:
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build:
    name: Build APK Android
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - name: Ambil kode
        uses: actions/checkout@v4

      # Jika Anda mengupload PKAI-ANDROID.zip apa adanya (tanpa diekstrak),
      # langkah ini mengekstraknya, lalu menyimpan hasilnya kembali ke repository.
      - name: Ekstrak PKAI-ANDROID.zip (jika ada)
        run: |
          if [ ! -f gradlew ] && [ -f PKAI-ANDROID.zip ]; then
            echo "ZIP ditemukan, mengekstrak..."
            unzip -q -o PKAI-ANDROID.zip -d _pkai_tmp
            SRC=_pkai_tmp
            if [ -d _pkai_tmp/PKAI-ANDROID ]; then SRC=_pkai_tmp/PKAI-ANDROID; fi
            # Folder .github tidak disalin: workflow sudah ada di repository,
            # dan token GitHub Actions tidak boleh mengubah file workflow.
            rm -rf "$SRC/.github"
            shopt -s dotglob
            cp -r "$SRC"/* .
            rm -rf _pkai_tmp PKAI-ANDROID.zip
            git config user.name "github-actions[bot]"
            git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
            git add -A
            git commit -m "Ekstrak PKAI-ANDROID.zip otomatis" || true
            git push || echo "Push gagal (izin). Build tetap dilanjutkan."
          fi
          if [ ! -f gradlew ]; then
            echo "::error::File gradlew tidak ditemukan. Upload isi project atau PKAI-ANDROID.zip ke root repository."
            exit 1
          fi

      - name: Siapkan Java 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Siapkan Android SDK
        uses: android-actions/setup-android@v3

      - name: Siapkan Gradle
        uses: gradle/actions/setup-gradle@v4

      - name: Build APK debug
        run: |
          chmod +x gradlew
          ./gradlew --no-daemon assembleDebug

      - name: Ganti nama APK
        run: |
          mkdir -p output
          cp app/build/outputs/apk/debug/app-debug.apk output/PKAI-v1.0.apk
          ls -la output

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: PKAI-APK
          path: output/PKAI-v1.0.apk
          if-no-files-found: error

  backend:
    name: Uji Backend Node.js
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        if: hashFiles('backend/package.json') != ''
        with:
          node-version: '22'
      - name: Install & uji
        if: hashFiles('backend/package.json') != ''
        working-directory: backend
        run: |
          npm ci || npm install
          npm test
```
