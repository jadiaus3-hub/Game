import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "your-api-key-here" 
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // AI Object Generation Endpoint
  app.post("/api/generate-objects", async (req, res) => {
    try {
      const { prompt, count = 3 } = req.body;
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are a creative game designer. Generate ${count} diverse 3D game objects for a fantasy world. 
            Each object should have a type, color (as hex code), description, and size (small/medium/large).
            Respond with JSON in this format: { "objects": [{ "type": string, "color": string, "description": string, "size": string }] }`
          },
          {
            role: "user",
            content: prompt || "Generate interesting fantasy game objects"
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      // Ensure we have valid objects
      if (!result.objects || !Array.isArray(result.objects)) {
        throw new Error("Invalid response format from AI");
      }

      res.json(result);
    } catch (error) {
      console.error("AI generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate objects",
        objects: [
          {
            type: "mysterious_orb",
            color: "#4a90e2",
            description: "A glowing blue orb with unknown properties",
            size: "medium"
          }
        ]
      });
    }
  });

  // AI Terrain Generation Endpoint
  app.post("/api/generate-terrain", async (req, res) => {
    try {
      const { size = 50, prompt } = req.body;
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `Generate a height map for a ${size}x${size} terrain grid. Heights should be between 0-10.
            Respond with JSON: { "heightMap": number[][], "description": string }
            Create interesting terrain with hills, valleys, and varied elevation.`
          },
          {
            role: "user",
            content: prompt || "Generate varied fantasy terrain"
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      // Validate and ensure proper format
      if (!result.heightMap || !Array.isArray(result.heightMap)) {
        throw new Error("Invalid terrain data from AI");
      }

      res.json(result);
    } catch (error) {
      console.error("Terrain generation error:", error);
      
      // Fallback terrain
      const { size: fallbackSize = 50 } = req.body;
      const fallbackHeightMap = Array(fallbackSize).fill(null).map(() => 
        Array(fallbackSize).fill(null).map(() => Math.random() * 2)
      );
      
      res.status(500).json({
        error: "Failed to generate terrain",
        heightMap: fallbackHeightMap,
        description: "Procedurally generated rolling hills"
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
