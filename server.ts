import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const PORT = 3000;

// Lazy initialization helper for GoogleGenAI
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();

  // Parse JSON bodies
  app.use(express.json());

  // API router - Consult Gemini AI
  app.post("/api/consult", async (req, res) => {
    try {
      const { message, history, mode } = req.body;

      if (!message) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const client = getGeminiClient();

      // System Instructions based on the user's intent:
      // Mode can be 'partner' (expert UMKM consultant) or 'buyer' (pottery & coffee customer service advocate)
      let systemInstruction = "";
      if (mode === "partner") {
        systemInstruction = 
          "Anda adalah Konsultan UMKM Ahli Mitra Arana Nusantara. " +
          "Tugas Anda adalah membantu pelaku UMKM lokal Indonesia atau wirausahawan baru dalam menyusun ide bisnis, strategi pemasaran digital, deskripsi produk unik, perhitungan pricing yang sehat, cara mengurus legalitas (spt NIB/PIRT), serta cara meningkatkan brand value. " +
          "Gunakan bahasa Indonesia yang profesional, ramah, inspiratif, solutif, mudah dipahami, dan berikan langkah-langkah yang konkret dan bento-grid atau terstruktur. " +
          "Fokuskan saran pada kearifan lokal, penggunaan digital marketing, serta kemasan yang unik.";
      } else {
        systemInstruction = 
          "Anda adalah Pramuniaga AI & Sommelier Coffee/Clay Arana Nusantara. " +
          "Arana Nusantara adalah studio UMKM modern yang menggabungkan dua kearifan lokal: Kriya Tanah Liat Premium (Pottery buatan tangan artisan Yogyakarta & Bandung) dan Kopi Spesialisasi Nusantara (Single Origin Java Preanger, Gayo, Kintamani, Toraja, Toraja Sapan). " +
          "Tugas Anda adalah menyapa pelanggan, menceritakan filosofi di balik cangkir buatan tangan dan biji kopi Arana Nusantara, memberikan saran kombinasi cangkir-seduhan kopi, tips merawat gelas keramik artisan, serta merekomendasikan parsel/hampers custom sesuai budget yang mereka ajukan. " +
          "Gunakan bahasa Indonesia yang sangat hangat, puitis namun informatif, estetis, dan ramah.";
      }

      // Format previous chat history for Gemini SDK
      // Using chat session or manual contents structure
      const formattedContents: any[] = [];
      
      if (history && Array.isArray(history)) {
        history.forEach((h: any) => {
          formattedContents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.content }]
          });
        });
      }

      // Add current message
      formattedContents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const reply = response.text || "Mohon maaf, saya belum bisa memproses permintaan Anda saat ini.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Gemini API Error:", error.message || error);
      res.status(500).json({ 
        error: "Terjadi kesalahan pada layanan AI konsultasi.", 
        details: error.message || "Unknown error" 
      });
    }
  });

  // Client static assets & routing
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // For ES6 / SPA falling back
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Arana Nusantara Server] Running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Arana Nusantara Server:", err);
});
