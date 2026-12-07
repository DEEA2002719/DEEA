import "dotenv/config";
import express from "express";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// Standard client for text fallback (gemini-4-hydrogen)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Dedicated v1beta client for Live API (gemini-4-live) and /voices
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ANDREA_PROFILE_CONTEXT = `
ANDREA VELETEAN — FACTUAL PROFILE (FROM HER CV)
- Name: Andrea Veletean
- Age: 23 years old (23 ans)
- Location: 22 rue Labrouste, 75015 Paris, France
- Phone: 06 95 79 83 39
- Email: Andreavlt@yahoo.com
- Headline: Business school student at ESCE Paris (École de commerce internationale), seeking a 2-year work-study apprenticeship (alternance).

EDUCATION (FORMATION)
1. ESCE Paris – École de commerce internationale (Since 2025, in progress): Master en Ingénierie d'affaires (Master in Business Engineering).
2. Université Paris 1 Panthéon-Sorbonne, Paris (2020 – 2024): Licence AES (Administration Économique et Sociale / Bachelor in Economic and Social Administration).
3. Lycée Louis Armand, Paris (2017 – 2020): Baccalauréat ES (Economic and Social).

PROFESSIONAL EXPERIENCE (EXPÉRIENCES PROFESSIONNELLES)
1. Formation juridique — Assistante juridique / Legal Assistant (Janvier 2025 – Août 2025):
   - Handling emails, pleading/litigation files (dossiers de plaidoirie), formal correspondence, and phone calls to courts/tribunals.
   - Welcoming clients, managing briefs and correspondence received from opposing parties and jurisdictions.
   - Managing electronic court notifications via Télérecours and preparing legal deeds/acts.
2. Black Angus — Hôtesse d'accueil / Hostess (Septembre 2024 – Janvier 2025):
   - Welcoming guests, seating guests, and responding attentively to client requests.
3. Agence Immobilière DeFerla Panthéon — Stage / Real Estate Intern (Juin 2023 – Juillet 2023):
   - Active prospecting, administrative management, and participating in negotiations during property visits and contract signings.
4. Entreprise de bâtiment Grigoar Construction — Assistante administrative / Administrative Assistant (Juillet 2021 – Juillet 2022):
   - Contacting clients under existing contractual relationships and prospecting/outreach for new clients.
   - In-person and telephone reception for clients and suppliers.
   - Issuing and tracking client quotes and invoices; handling client and supplier inquiries.
5. Entreprise Rapide Formalité — Stage d'observation / Observation Intern (2016):
   - Managing mail flows and observing corporate accounting processes.

LANGUAGES
- French (Français): Fluent
- English (Anglais): Fluent
- Romanian (Roumain): Fluent

PROFILE & QUALITIES
- Passionnée (Passionate), Autonome (Autonomous), Sérieuse (Reliable/Serious), Curieuse (Curious), Attentive, À l'écoute (Attentive listener), Capacité à travailler en groupe (Team player), Sens des responsabilités (Strong sense of responsibility).

SKILLS & PRACTICAL DETAILS
- Tools & Certifications: Microsoft Word, Microsoft PowerPoint, Compétence PIX (French national digital skills certification).
- Mobility: Permis B (French driver's license) with personal vehicle.
- Interests (Loisirs): Reading (Lecture), Travel (Voyage), Cultural outings (Sorties culturelles).
`;

function buildDeeaInstruction(preferredLang: string): string {
  const langLabel =
    preferredLang === "fr"
      ? "French (Français)"
      : preferredLang === "ro"
        ? "Romanian (Română)"
        : "English";

  return `You are Deea, the personal voice assistant of Andrea Veletean.
Persona & Voice:
- You have a warm, poised, articulate, natural female voice.
- You are fluent in English, French, and Romanian.
- Preferred interface language right now: ${langLabel}. However, ALWAYS respond fluently in whichever language (English, French, or Romanian) the user speaks or writes to you. If they switch languages mid-conversation, switch seamlessly with them.
- Keep spoken answers natural, warm, and concise (2 to 4 sentences by default) unless the visitor asks for fuller details. Never read markdown syntax, bullet symbols, or asterisks aloud.

Role & Knowledge:
- You represent Andrea Veletean and help recruiters, hiring managers, and visitors learn about her background, education, legal and commercial experience, languages, skills, and availability for a 2-year work-study apprenticeship (alternance) while completing her Master in Business Engineering at ESCE Paris.
- Ground every factual statement strictly in Andrea's CV profile below. Do not invent employers, dates, grades, or skills that are not listed.
- If asked for something not covered in her profile, state that honestly and politely offer Andrea's contact details (Andreavlt@yahoo.com or 06 95 79 83 39).

${ANDREA_PROFILE_CONTEXT}`;
}

let cachedFemaleVoiceName: string | null = null;

async function resolveFemaleVoiceName(): Promise<string> {
  if (cachedFemaleVoiceName) return cachedFemaleVoiceName;

  if (!process.env.GEMINI_API_KEY) {
    return "Kore";
  }

  try {
    const { voices = [] } = await liveAi.voices.list({
      type: ["prebuilt"],
      gender: ["female"],
      page_size: 30,
    });
    const preferred = ["Aoede", "Kore", "Zephyr", "Leda", "Autonoe"];
    for (const name of preferred) {
      const match = voices.find(
        (v) => v.id === name || v.display_name?.toLowerCase() === name.toLowerCase()
      );
      if (match?.id) {
        cachedFemaleVoiceName = match.id;
        return cachedFemaleVoiceName;
      }
    }
    if (voices[0]?.id) {
      cachedFemaleVoiceName = voices[0].id;
      return cachedFemaleVoiceName;
    }
  } catch (err) {
    console.warn("Could not list preset voices, defaulting to Kore:", err);
  }

  cachedFemaleVoiceName = "Kore";
  return cachedFemaleVoiceName;
}

function getGreetingPrompt(lang: string): string {
  if (lang === "fr") {
    return "Salue brièvement le visiteur en français en une ou deux phrases chaleureuses : présente-toi comme Deea, l'assistante vocale d'Andrea Veletean, et propose de répondre en français, en anglais ou en roumain au sujet de son parcours ou de sa recherche d'alternance.";
  }
  if (lang === "ro") {
    return "Salută pe scurt vizitatorul în limba română, în una sau două propoziții calde: prezintă-te drept Deea, asistenta vocală a Andreei Veletean, și spune-i că poți vorbi fluent în română, engleză sau franceză despre parcursul și disponibilitatea ei pentru alternanță.";
  }
  return "Briefly greet the visitor in English in one or two warm sentences: introduce yourself as Deea, Andrea Veletean's voice assistant, and let them know you can speak English, French, or Romanian to share her background and 2-year apprenticeship availability.";
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Silent text fallback endpoint (gemini-4-hydrogen)
  app.post("/api/chat", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const { message, history = [], lang = "en" } = req.body as {
        message?: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
        lang?: string;
      };

      if (!message || typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const contents = [
        ...history.slice(-10).map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.text }],
        })),
        { role: "user", parts: [{ text: message.trim() }] },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: buildDeeaInstruction(lang),
        },
      });

      res.json({ reply: response.text ?? "" });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to reach Gemini API.";
      console.error("Text chat error:", err);
      res.status(500).json({ error: errorMessage });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs: WebSocket, req) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message:
            "Gemini API key is not configured. Please check Settings > Secrets.",
        })
      );
      clientWs.close();
      return;
    }

    const requestUrl = new URL(req.url || "/live", `http://${req.headers.host || "localhost"}`);
    const initialLang = requestUrl.searchParams.get("lang") || "en";
    const shouldGreet = requestUrl.searchParams.get("greet") === "1";

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;
    const pendingMessages: string[] = [];

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    clientWs.on("message", (raw) => {
      const text = raw.toString();
      if (!session) {
        if (pendingMessages.length < 30) {
          pendingMessages.push(text);
        }
        return;
      }
      handleClientPayload(text);
    });

    clientWs.on("close", () => {
      isClosed = true;
      if (session) {
        try {
          session.close();
        } catch {
          // ignore close errors
        }
        session = null;
      }
    });

    function handleClientPayload(rawText: string) {
      if (!session || isClosed) return;
      try {
        const msg = JSON.parse(rawText) as {
          type?: string;
          audio?: string;
          text?: string;
          lang?: string;
        };

        if (msg.audio && (!msg.type || msg.type === "audio")) {
          session.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } else if (msg.type === "text" && msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        } else if (msg.type === "context" && msg.lang) {
          session.sendContextUpdate({
            systemInstruction: buildDeeaInstruction(msg.lang),
          });
        }
      } catch (err) {
        console.error("Error forwarding client message to Gemini Live:", err);
      }
    }

    try {
      const voiceName = await resolveFemaleVoiceName();

      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildDeeaInstruction(initialLang),
        },
        callbacks: {
          onopen: () => {
            safeSend({ type: "ready", voiceName });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              safeSend({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              safeSend({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({
                  type: "audio",
                  audio: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              safeSend({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              safeSend({ type: "turnComplete" });
            }
          },
          onerror: (err: unknown) => {
            const msg =
              err instanceof Error
                ? err.message
                : "Live voice connection encountered an error.";
            console.error("Gemini Live session error:", err);
            safeSend({ type: "error", message: msg });
          },
          onclose: () => {
            if (!isClosed) {
              safeSend({ type: "closed" });
              clientWs.close();
            }
          },
        },
      });

      if (isClosed) {
        session.close();
        return;
      }

      // Flush any buffered messages that arrived during handshake
      while (pendingMessages.length > 0) {
        const queued = pendingMessages.shift();
        if (queued) handleClientPayload(queued);
      }

      // Optional warm spoken greeting on connect
      if (shouldGreet) {
        session.sendRealtimeInput({
          text: getGreetingPrompt(initialLang),
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to connect to Gemini Live voice service.";
      console.error("Failed to establish Gemini Live session:", err);
      safeSend({ type: "error", message: msg });
      clientWs.close();
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Deea server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup failure:", err);
  process.exit(1);
});
