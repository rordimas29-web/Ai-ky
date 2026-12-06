/**
 * PKAI Backend — PROJEK KYBORD AI
 * Server Node.js yang meneruskan pertanyaan dari keyboard PKAI ke OpenAI Responses API.
 * API key OpenAI HANYA disimpan di server (environment variable), tidak pernah di APK.
 */
import express from "express";
import OpenAI from "openai";

const PORT = Number(process.env.PORT) || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
// Model default: gpt-5.4-mini (tercantum di dokumentasi resmi OpenAI).
// Ganti lewat environment variable OPENAI_MODEL sesuai model yang tersedia di akun Anda.
const OPENAI_MODEL = (process.env.OPENAI_MODEL || "gpt-5.4-mini").trim();
const PKAI_TOKEN = (process.env.PKAI_TOKEN || "").trim();
const MAX_OUTPUT_TOKENS = Number(process.env.MAX_OUTPUT_TOKENS) || 1200;
const MAX_QUESTION_CHARS = 4000;
const RATE_LIMIT_PER_MINUTE = Number(process.env.RATE_LIMIT_PER_MINUTE) || 20;

const client = OPENAI_API_KEY
  ? new OpenAI({ apiKey: OPENAI_API_KEY, timeout: 60_000, maxRetries: 1 })
  : null;

// ---------------------------------------------------------------------------
// Instruksi AI
// ---------------------------------------------------------------------------
const BASE_INSTRUCTIONS = `Kamu adalah PKAI, asisten AI di dalam keyboard Android.
Selalu jawab dalam bahasa Indonesia yang jelas, ramah, dan mudah dipahami pelajar,
kecuali pengguna meminta bahasa lain secara tegas.
Kemampuanmu: menjawab soal sekolah, menjelaskan matematika langkah demi langkah,
menjelaskan IPA dan IPS, Bahasa Indonesia, Bahasa Inggris, menerjemahkan, merangkum,
memperbaiki kalimat, membantu pemrograman, dan menjawab pertanyaan umum.
Jawaban akan ditempel ke aplikasi chat, jadi:
- Ringkas dan langsung ke inti (biasanya di bawah 150 kata kecuali diminta detail).
- Jangan gunakan Markdown berat (tanpa tabel, tanpa heading #). Boleh daftar bernomor sederhana.
- Untuk matematika, tulis langkah singkat dan hasil akhir yang jelas, gunakan simbol biasa (x, /, ^).
- Jika tidak yakin, katakan terus terang.`;

const MODE_INSTRUCTIONS = {
  jawab: "Jawab pertanyaan atau soal berikut. Jelaskan singkat alasannya.",
  terjemah:
    "Terjemahkan teks berikut. Jika teks berbahasa Indonesia, terjemahkan ke bahasa Inggris; " +
    "jika bahasa lain, terjemahkan ke bahasa Indonesia. Jika pengguna menyebut bahasa tujuan, ikuti itu. " +
    "Berikan hanya hasil terjemahan.",
  rangkum: "Rangkum teks berikut dalam beberapa kalimat atau poin singkat berbahasa Indonesia.",
  perbaiki:
    "Perbaiki ejaan, tata bahasa, dan susunan kalimat berikut tanpa mengubah maknanya. " +
    "Pertahankan bahasa aslinya. Berikan hanya kalimat hasil perbaikan.",
  kode:
    "Bantu pertanyaan pemrograman berikut. Berikan penjelasan singkat berbahasa Indonesia " +
    "dan contoh kode yang ringkas bila perlu.",
};

// ---------------------------------------------------------------------------
// Aplikasi Express
// ---------------------------------------------------------------------------
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json({ limit: "64kb" }));

// Tangani body JSON yang rusak dengan pesan yang jelas.
app.use((err, _req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Format JSON tidak valid." });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Teks terlalu panjang." });
  }
  return next(err);
});

// Token aplikasi opsional untuk mencegah orang lain memakai server Anda.
function checkToken(req, res, next) {
  if (!PKAI_TOKEN) return next();
  if (req.get("X-PKAI-Token") === PKAI_TOKEN) return next();
  return res.status(401).json({ error: "Token aplikasi salah atau belum diisi. Periksa menu Pengaturan di PKAI." });
}

// Pembatas permintaan sederhana per IP (dalam memori).
const hits = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || "unknown";
  const list = (hits.get(key) || []).filter((t) => now - t < 60_000);
  if (list.length >= RATE_LIMIT_PER_MINUTE) {
    return res.status(429).json({ error: "Terlalu banyak pertanyaan. Tunggu 1 menit lalu coba lagi." });
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return next();
}

// Cache hasil pengecekan model agar /health tidak memanggil OpenAI terus-menerus.
let modelCheck = { at: 0, available: null, error: "" };
async function checkModel() {
  if (!client) return { available: null, error: "OPENAI_API_KEY belum diatur di server." };
  if (Date.now() - modelCheck.at < 5 * 60_000) return modelCheck;
  try {
    await client.models.retrieve(OPENAI_MODEL);
    modelCheck = { at: Date.now(), available: true, error: "" };
  } catch (err) {
    const status = err?.status;
    if (status === 404) {
      modelCheck = { at: Date.now(), available: false, error: `Model "${OPENAI_MODEL}" tidak ditemukan untuk API key ini.` };
    } else {
      // Jangan cache error sementara (jaringan, 401, 429).
      return { available: status === 401 ? false : null, error: friendlyError(err) };
    }
  }
  return modelCheck;
}

app.get("/", (_req, res) => {
  res.json({ name: "PKAI Backend", status: "ok", endpoints: ["GET /health", "POST /api/ask"] });
});

app.get("/health", checkToken, async (req, res) => {
  const body = {
    status: "ok",
    service: "PKAI Backend",
    version: "1.0.0",
    model: OPENAI_MODEL,
    apiKeyConfigured: Boolean(OPENAI_API_KEY),
    tokenRequired: Boolean(PKAI_TOKEN),
    modelAvailable: null,
    modelCheckError: "",
    time: new Date().toISOString(),
  };
  if (req.query.check === "1") {
    const mc = await checkModel();
    body.modelAvailable = mc.available;
    body.modelCheckError = mc.error || "";
  }
  res.json(body);
});

app.post("/api/ask", checkToken, rateLimit, async (req, res) => {
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  const mode = typeof req.body?.mode === "string" && MODE_INSTRUCTIONS[req.body.mode] ? req.body.mode : "jawab";

  if (!question) return res.status(400).json({ error: "Pertanyaan tidak boleh kosong." });
  if (question.length > MAX_QUESTION_CHARS) {
    return res.status(400).json({ error: `Pertanyaan terlalu panjang (maksimal ${MAX_QUESTION_CHARS} karakter).` });
  }
  if (!client) {
    return res.status(503).json({ error: "Server belum dikonfigurasi: OPENAI_API_KEY belum diatur." });
  }

  try {
    const response = await client.responses.create({
      model: OPENAI_MODEL,
      instructions: `${BASE_INSTRUCTIONS}\n\nTugas: ${MODE_INSTRUCTIONS[mode]}`,
      input: question,
      max_output_tokens: MAX_OUTPUT_TOKENS,
      store: false,
    });

    const answer = (response.output_text || "").trim();
    if (!answer) {
      const reason = response.incomplete_details?.reason;
      return res.status(502).json({
        error: reason === "max_output_tokens"
          ? "Jawaban terpotong karena batas token. Naikkan MAX_OUTPUT_TOKENS di server atau persingkat pertanyaan."
          : "AI tidak mengembalikan jawaban. Coba lagi.",
      });
    }
    // response.model = nama model yang BENAR-BENAR dipakai oleh OpenAI.
    return res.json({ answer, model: response.model || OPENAI_MODEL, mode });
  } catch (err) {
    console.error("[PKAI] OpenAI error:", err?.status, err?.message);
    const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 502;
    return res.status(status === 401 ? 502 : status).json({ error: friendlyError(err) });
  }
});

app.use((_req, res) => res.status(404).json({ error: "Endpoint tidak ditemukan." }));

// Penanganan error terakhir.
app.use((err, _req, res, _next) => {
  console.error("[PKAI] Server error:", err);
  res.status(500).json({ error: "Terjadi kesalahan di server." });
});

function friendlyError(err) {
  const status = err?.status;
  const msg = String(err?.message || "");
  if (status === 401) return "API key OpenAI tidak valid. Periksa OPENAI_API_KEY di server.";
  if (status === 403) return "API key tidak punya akses ke model ini atau wilayah tidak didukung.";
  if (status === 404) return `Model "${OPENAI_MODEL}" tidak tersedia untuk akun ini. Ganti OPENAI_MODEL.`;
  if (status === 429) {
    if (/quota|billing/i.test(msg)) return "Kuota/saldo OpenAI habis. Isi saldo di platform.openai.com.";
    return "Batas permintaan OpenAI tercapai. Coba lagi sebentar.";
  }
  if (status === 400) return `Permintaan ditolak OpenAI: ${msg.slice(0, 200)}`;
  if (status >= 500) return "Server OpenAI sedang bermasalah. Coba lagi nanti.";
  if (err instanceof OpenAI.APIConnectionTimeoutError) return "OpenAI terlalu lama merespons. Coba lagi.";
  if (err instanceof OpenAI.APIConnectionError) return "Server tidak bisa terhubung ke OpenAI.";
  return "Gagal menghubungi AI: " + (msg.slice(0, 200) || "kesalahan tidak diketahui");
}

export default app;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`[PKAI] Backend berjalan di port ${PORT}`);
    console.log(`[PKAI] Model: ${OPENAI_MODEL} | API key: ${OPENAI_API_KEY ? "ada" : "BELUM diatur"} | Token: ${PKAI_TOKEN ? "aktif" : "nonaktif"}`);
  });
}
