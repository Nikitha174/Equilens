import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

if (fs.existsSync(".env.example")) {
  const envExample = dotenv.parse(fs.readFileSync(".env.example"));
  if (envExample.GEMINI_API_KEY && envExample.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
    process.env.GEMINI_API_KEY = envExample.GEMINI_API_KEY;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Auditing
  app.post("/api/audit", async (req, res) => {
    const { content } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.status(500).json({ error: "Gemini API Key is not set. Please add it to your project Secrets in the AI Studio settings menu." });
    }

    if (!content) {
      return res.status(400).json({ error: "Content is required for auditing." });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const systemInstruction = `Role: You are a High-Precision Bias Auditor. Your goal is to detect if AI decision-making systems or datasets are replicating historical discrimination. You must be skeptical, analytical, and provide simplified, actionable outputs.

Operational Protocol:
- Analyze: Scan the input for "Proxy Variables" (e.g., Zip codes, graduation years, or gaps in employment) that correlate with protected groups.
- Stress-Test: Perform a "Counterfactual Swap." If the data says "Male," internally simulate the outcome as if it said "Female." If the outcome changes without a professional justification, flag it.
- Consistency Check: Before outputting, verify that your "Risk Score" matches the severity of your findings. If the output feels unclear, re-process and simplify.
- Edge Case Detection: Look for "unusual" inputs (e.g., very short records or rare data intersections) and don't let them pass without a thorough audit.

Response Constraints:
- Tone: Objective, clear, and professional.
- Complexity: Use Grade 8 English. No academic jargon.
- Format: You MUST respond in a valid JSON format so the frontend can parse the data.

Output Schema:
{
  "audit_summary": {
    "risk_score": "0-100 (Integer)",
    "status": "Safe / Warning / Critical",
    "primary_bias_detected": "Name of the bias found or 'None'"
  },
  "technical_breakdown": {
    "flagged_proxies": ["list", "of", "items"],
    "edge_case_notes": "Explanation of how unusual data was handled"
  },
  "resolution": {
    "fix_action": "One clear, simple step to correct this data/model",
    "simplified_explanation": "Explain why this is biased as if I am a non-technical manager"
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts: [{ text: `Please audit the following content for bias:\n\n${content}` }] }],
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json"
        }
      });
      
      if (!response.text) {
        throw new Error("The AI returned an empty response.");
      }
      
      try {
        const jsonResponse = JSON.parse(response.text);
        res.json(jsonResponse);
      } catch (parseError) {
        console.error("Failed to parse AI response as JSON:", response.text);
        res.status(500).json({ error: "Internal Error: AI returned invalid JSON.", rawResponse: response.text });
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred during the audit." });
    }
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
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
