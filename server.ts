import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI
let genAI: GoogleGenAI | null = null;
function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      genAI = new GoogleGenAI({ apiKey });
    }
  }
  return genAI;
}

// Health Check API
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    system: "HELIX-02-33 — Kernel Híbrido AETHER-DSL / C-ABI y Celdas Autoverificables CRC-5",
    originRepository: "2026.2.0-AETHER / AETHER-DSL (HELIX PRIME 3333)",
    nativeKernel: "native/aether_kernel.c",
    version: "2026.2.0-AETHER"
  });
});

// Gemini AI Assistant endpoint for AETHER-DSL code generation & analysis
app.post("/api/assistant", async (req, res) => {
  try {
    const { prompt, currentCode, action } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment."
      });
    }

    const systemInstruction = `
Eres el asistente de ingeniería del lenguaje AETHER-DSL (con retrocompatibilidad con glifos Q-Omega).

REGLAS GRAMATICALES REALES IMPLEMENTADAS EN EL PARSER:
1. Contrato obligatorio de 5 campos de encabezado (5-Tuple):
   - (𝚯_Ctx "Dominio.Subsistema")  [alias legacy: Ω_O]
   - (𝚯_Auth :payload "Descripción" :signer "Autor")  [alias legacy: Ω_A]
   - (𝚯_Cost :cycles 500.00 :unit "MicroKernelOps")  [alias legacy: Ω_P]
   - (𝚯_Hash "[0x7FEE26DBFF29]")  [alias legacy: Ω_S]
   - (𝚯_Sync :trigger "NOW")  [alias legacy: Ω_T]

2. Primitivas soportadas por el lexer/parser:
   - DISPATCH, COMPRESS, SYNCHRONIZE, ANCHOR, COLLAPSE (y alias INVOCAR, COMPRIMIR, VIBRAR, ANCLAR, COLAPSAR).
   - Operadores: ∇, Δ, Σ, Π, ↑, ↓, ⊕, ⬡, 🛡, ⚡, ⇄, λ.

Responde con rigor técnico, sin afirmar propiedades físicas inexistentes, y entrega código .aether sintácticamente válido con paréntesis balanceados.
`;

    let userPrompt = "";
    if (action === "explain") {
      userPrompt = `Explica analíticamente el siguiente script AETHER-DSL en términos de contrato de 5 campos, AST determinista, celdas atómicas de 33 bits (HELIX PRIME 3333) y empaquetado de 2 bits:\n\n${currentCode}`;
    } else if (action === "optimize") {
      userPrompt = `Optimiza este código AETHER-DSL para empaquetado de 2 bits (ratio real 4.00:1), codificación limpia en celdas HelixCell33 y cumplimiento estricto del contrato de encabezado de 5 campos:\n\n${currentCode}`;
    } else {
      userPrompt = `Escribe un script .aether sintácticamente válido en AETHER-DSL (HELIX PRIME 3333) para la siguiente solicitud:\n"${prompt}"\n\nSi hay código actual relevante, adáptalo:\n${currentCode || "Sin código previo"}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
      }
    });

    const responseText = response.text || "";
    
    // Extract code block if available
    const codeMatch = responseText.match(/```(?:lisp|qomega|omega)?\n([\s\S]*?)\n```/);
    const extractedCode = codeMatch ? codeMatch[1] : null;

    res.json({
      reply: responseText,
      generatedCode: extractedCode
    });
  } catch (err: any) {
    console.error("Gemini Assistant error:", err);
    res.status(500).json({ error: err.message || "Error procesando solicitud con Gemini" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Q-OMEGA KERNEL] Servidor ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
