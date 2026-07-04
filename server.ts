import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config({ path: '.env.local' });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://api.siliconflow.cn/v1",
  });

  app.post("/api/generate-config", async (req, res) => {
    try {
      const { prompt, configType, platform, tunnelType, password, customPort } = req.body;
      
      const systemPrompt = `You are a professional Virtual Browser and Browser Sharing deployment architect.
Your task is to generate complete, functional configuration code and step-by-step guidance for a virtual browser sharing setup based on user inputs:
- Configuration Type: ${configType || 'Neko (Multiplayer Docker)'}
- Target Platform: ${platform || 'Linux/Docker'}
- Inward Tunneling: ${tunnelType || 'cpolar'}
- Sharing Security Password: ${password || 'neko_password_123'}
- Service Port: ${customPort || '8080'}

You MUST generate the configurations fully without any truncated blocks, shortcuts, or generic placeholders.
Provide output strictly formatted as a JSON object matching this schema:
{
  "explanation": "A friendly, comprehensive, markdown-formatted explanation of how to deploy and configure this exact setup on the user's platform. Include terminal commands and pre-requisites.",
  "dockerCompose": "A fully functional docker-compose.yml configuration with appropriate port mapping, environment variables (NEKO_PASSWORD, NEKO_PASSWORD_ADMIN, etc.), volume mounts, and network configurations.",
  "electronMain": "A clean, functional Electron main.js file that wraps the shared virtual browser URL with proper desktop menu, security constraints, and login code.",
  "launchScript": "A complete, executable shell or batch script (e.g., start.sh or start.bat) that automates Docker launch, starts the tunnel tool, and echo-prints the public sharing URL.",
  "additionalConfigs": "Additional configuration info such as custom tunnel YAML, .env configurations, or dependency configurations."
}

Ensure that all parameters (such as the password '${password}', service port '${customPort}', etc.) are actively injected and configured in the generated scripts and docker-compose configurations. Be precise, accurate, and professional.`;

      const response = await openai.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt || "Generate a standard multiplayer virtual browser sharing configuration with a secure password." }
        ],
        response_format: { type: "json_object" },
      });

      const responseText = response.choices[0]?.message?.content || "{}";
      res.json(JSON.parse(responseText));
    } catch (error: any) {
      console.error("Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate configuration." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
