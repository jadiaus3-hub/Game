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

  // Complete Game Generation Endpoint
  app.post("/api/generate-game", async (req, res) => {
    try {
      const { prompt } = req.body;
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an expert game designer. Create a complete 3D game specification based on the user's request.
            Generate a comprehensive game with terrain, player, objects, enemies, lighting, rules, and UI.
            Respond with JSON in this exact format:
            {
              "id": "game-{timestamp}",
              "title": "Game Title in Thai",
              "description": "User's original request",
              "gameType": "racing|adventure|puzzle|space|platformer|rpg",
              "terrain": {
                "type": "terrain type",
                "size": 100,
                "color": "#hexcolor",
                "texture": "grass|sand|metal|space"
              },
              "player": {
                "type": "car|character|spaceship|creature",
                "color": "#hexcolor", 
                "size": [width, height, depth],
                "abilities": ["ability1", "ability2"],
                "speed": 0.1
              },
              "objects": [
                {
                  "id": "obj1",
                  "type": "object type",
                  "position": [x, y, z],
                  "scale": [x, y, z],
                  "color": "#hexcolor",
                  "description": "Thai description",
                  "interactive": true/false,
                  "collectible": true/false
                }
              ],
              "lighting": {
                "ambient": {"intensity": 0.4, "color": "#ffffff"},
                "directional": {"intensity": 1, "color": "#ffffff", "position": [10, 20, 5]}
              },
              "gameRules": {
                "objective": "Thai objective",
                "winCondition": "Thai win condition",
                "controls": ["control1", "control2"]
              },
              "ui": {
                "backgroundColor": "#hexcolor",
                "primaryColor": "#hexcolor", 
                "secondaryColor": "#hexcolor",
                "instructions": ["Thai instruction1", "Thai instruction2"]
              }
            }`
          },
          {
            role: "user",
            content: `Create a complete 3D game: ${prompt}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const gameData = JSON.parse(response.choices[0].message.content || "{}");
      gameData.id = `game-${Date.now()}`;
      
      res.json(gameData);
    } catch (error) {
      console.error("Game generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate game",
        fallback: true
      });
    }
  });

  // Game Modification Endpoint
  app.post("/api/modify-game", async (req, res) => {
    try {
      const { currentGame, modification } = req.body;
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are a game modification expert. Modify the existing game based on the user's request.
            Keep the same JSON structure but update the relevant parts. Maintain game ID and core structure.
            Only change what the user specifically requests to modify.`
          },
          {
            role: "user",
            content: `Current game: ${JSON.stringify(currentGame)}
            
            Modification request: ${modification}
            
            Return the modified game with the same JSON structure.`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const modifiedGame = JSON.parse(response.choices[0].message.content || "{}");
      
      res.json(modifiedGame);
    } catch (error) {
      console.error("Game modification error:", error);
      res.status(500).json({ 
        error: "Failed to modify game",
        originalGame: req.body.currentGame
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
