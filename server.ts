import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy init Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API Routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Analyze Business Model Canvas
app.post('/api/ai/analyze-bmc', async (req, res) => {
  try {
    const { canvasData, promptType } = req.body;
    const ai = getGeminiClient();

    let systemPrompt = `You are an elite startup advisor and venture capitalist specializing in Business Model Canvas analysis, business unit economics, and value proposition design.`;
    
    let userPrompt = `Analyze the following Business Model Canvas dataset:
${JSON.stringify(canvasData, null, 2)}

Provide a comprehensive, highly actionable structured JSON response with:
1. "swot": object with arrays for "strengths", "weaknesses", "opportunities", "threats" (3-4 concise points each).
2. "valuePropFeedback": summary string evaluating the core value proposition.
3. "riskFactors": array of objects { "risk": string, "impact": "High" | "Medium" | "Low", "mitigation": string }.
4. "pitchScript": a compelling 60-second elevator pitch script for investors or clients.
5. "growthAdvice": array of 3-4 specific strategies to scale from $10,000/week.
6. "actionItems": array of 4-5 prioritized next steps.

Return strictly valid JSON adhering to this structure.`;

    if (promptType === 'pitch') {
      userPrompt = `Based on this Business Model Canvas:
${JSON.stringify(canvasData, null, 2)}

Draft three distinct elevator pitches:
1. "Investor Pitch" (focused on ROI, cashflow, growth scalability)
2. "Customer Pitch" (focused on pain points like timesheet hassle, overdue payment stress, employee satisfaction)
3. "Partner Pitch" (focused on construction companies and MCST managing agents)

Return a structured JSON object with keys "investorPitch", "customerPitch", "partnerPitch".`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    const jsonResult = JSON.parse(rawText);
    res.json({ success: true, data: jsonResult });
  } catch (error: any) {
    console.error('Error analyzing BMC:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze Business Model Canvas with AI.',
    });
  }
});

// Interactive AI Business Advisor Chat
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, canvasData } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are a world-class startup advisor expert in the Business Model Canvas.
The user is working on the following Business Model Canvas context:
${JSON.stringify(canvasData, null, 2)}

Answer questions directly, concisely, and actionable. Offer concrete business advice, pricing ideas, go-to-market strategies, and risk mitigation.`;

    const chatMessages = messages.map((m: { role: string; content: string }) => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: chatMessages,
      config: {
        systemInstruction,
      },
    });

    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error('Error in AI Chat:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process AI chat message.',
    });
  }
});

// Integrate Vite middleware in development or static serve in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
