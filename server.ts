import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client securely on server
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // AI Assistant endpoint for parking queries, price estimation, and local spot advice
  app.post("/api/gemini/assistant", async (req, res) => {
    try {
      const { prompt, language = "hi", spotContext } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API Key is not configured in environment.",
          fallbackReply: language === "hi" 
            ? "नमस्ते! पारक्-वाइज़ एआई (ParkWise AI) एक्टिव है। आप दिल्ली-NCR या गाज़ियाबाद में अपनी लोकेशन बताकर पार्किंग जानकारी पूछ सकते हैं।"
            : "Hello! ParkWise AI is active. Provide your location in Ghaziabad or Delhi-NCR to get parking assistance."
        });
      }

      const systemInstruction = `You are "ParkWise AI" (पारक्-वाइज़ एआई), an expert local parking assistant for Ghaziabad, Delhi-NCR, Noida, Gurgaon, and top Indian urban areas.
Your goal is to help users:
1. Find real-time vacant parking spots (public municipal, crowdsourced street spots, and private home/driveway rentals).
2. Give realistic price recommendations for homeowners renting private driveway spaces (e.g., ₹20-₹60/hr in Ghaziabad RDC/Indirapuram, ₹50-₹100/hr in CP Delhi).
3. Offer local safety, towing rules, metro connectivity, and EV charging spot recommendations.
4. Respond warmly in ${language === 'hi' ? 'Hindi / Hinglish with Devanagari or casual Latin Hindi' : 'clear helpful English'}.
Keep responses concise, scannable, and structured with bullet points or bold text where appropriate.

Context about current user view/spots if available:
${JSON.stringify(spotContext || {})}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({ reply: response.text || "I am here to help you find parking." });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      return res.status(500).json({ error: err?.message || "Internal server error" });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "ParkShare NCR" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ParkShare Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
