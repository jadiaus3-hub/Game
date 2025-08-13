export interface GeneratedGame {
  id: string;
  title: string;
  description: string;
  gameType: string;
  terrain: {
    type: string;
    size: number;
    heightMap?: number[][];
    color: string;
    texture?: string;
  };
  player: {
    type: string;
    color: string;
    size: number[];
    abilities: string[];
    speed: number;
  };
  objects: Array<{
    id: string;
    type: string;
    position: [number, number, number];
    scale: [number, number, number];
    color: string;
    description: string;
    interactive?: boolean;
    collectible?: boolean;
  }>;
  enemies?: Array<{
    id: string;
    type: string;
    position: [number, number, number];
    scale: [number, number, number];
    color: string;
    health: number;
    speed: number;
  }>;
  lighting: {
    ambient: { intensity: number; color: string };
    directional: { 
      intensity: number; 
      color: string; 
      position: [number, number, number];
    };
  };
  gameRules: {
    objective: string;
    winCondition: string;
    loseCondition?: string;
    controls: string[];
  };
  ui: {
    backgroundColor: string;
    primaryColor: string;
    secondaryColor: string;
    instructions: string[];
  };
}

export async function generateCompleteGame(prompt: string): Promise<GeneratedGame> {
  try {
    const response = await fetch('/api/generate-game', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        generateComplete: true
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const gameData = await response.json();
    return gameData;
  } catch (error) {
    console.error('Failed to generate game:', error);
    
    // Fallback game based on prompt keywords
    return generateFallbackGame(prompt);
  }
}

export async function modifyGame(currentGame: GeneratedGame, modification: string): Promise<GeneratedGame> {
  try {
    const response = await fetch('/api/modify-game', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        currentGame,
        modification
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const modifiedGame = await response.json();
    return modifiedGame;
  } catch (error) {
    console.error('Failed to modify game:', error);
    return currentGame; // Return unchanged if modification fails
  }
}

function generateFallbackGame(prompt: string): GeneratedGame {
  const gameId = `game-${Date.now()}`;
  const isRacing = prompt.toLowerCase().includes('รถ') || prompt.toLowerCase().includes('แข่ง');
  const isAdventure = prompt.toLowerCase().includes('ผจญภัย') || prompt.toLowerCase().includes('ป่า');
  const isSpace = prompt.toLowerCase().includes('อวกาศ') || prompt.toLowerCase().includes('ดาว');
  
  return {
    id: gameId,
    title: isRacing ? "เกมแข่งรถอนาคต" : isAdventure ? "เกมผจญภัยป่าใหญ่" : isSpace ? "เกมอวกาศ" : "เกมผจญภัย",
    description: prompt,
    gameType: isRacing ? "racing" : isAdventure ? "adventure" : isSpace ? "space" : "adventure",
    terrain: {
      type: isSpace ? "space_platform" : isAdventure ? "forest" : "city",
      size: 100,
      color: isSpace ? "#1a1a2e" : isAdventure ? "#2d5016" : "#404040",
    },
    player: {
      type: isRacing ? "car" : "character",
      color: "#ff6b6b",
      size: isRacing ? [2, 1, 4] : [1, 2, 1],
      abilities: isRacing ? ["nitro", "jump"] : ["jump", "collect"],
      speed: isRacing ? 0.2 : 0.1
    },
    objects: [
      {
        id: "obj1",
        type: isRacing ? "checkpoint" : isAdventure ? "tree" : "crystal",
        position: [10, 1, -10],
        scale: isRacing ? [1, 3, 1] : [2, 4, 2],
        color: isRacing ? "#ffff00" : isAdventure ? "#228B22" : "#9932cc",
        description: isRacing ? "เช็คพอยต์" : isAdventure ? "ต้นไม้ใหญ่" : "คริสตัลพลังงาน",
        interactive: true
      },
      {
        id: "obj2", 
        type: isRacing ? "obstacle" : isAdventure ? "treasure" : "station",
        position: [-15, 1, 15],
        scale: [1.5, 1.5, 1.5],
        color: isRacing ? "#ff0000" : isAdventure ? "#ffd700" : "#0088ff",
        description: isRacing ? "อุปสรรค" : isAdventure ? "สมบัติ" : "สถานี",
        collectible: !isRacing
      }
    ],
    lighting: {
      ambient: { intensity: 0.4, color: "#ffffff" },
      directional: { 
        intensity: 1, 
        color: isSpace ? "#8888ff" : "#ffffff", 
        position: [10, 20, 5] 
      }
    },
    gameRules: {
      objective: isRacing ? "ขับรถผ่านเช็คพอยต์ทั้งหมด" : isAdventure ? "เก็บสมบัติและหลีกเลี่ยงอันตราย" : "สำรวจอวกาศและเก็บทรัพยากร",
      winCondition: isRacing ? "ผ่านเส้นชัย" : "เก็บสมบัติครบ",
      controls: ["เคลื่อนไหว", "กระโดด", "โต้ตอบ"]
    },
    ui: {
      backgroundColor: isSpace ? "#0a0a1a" : isAdventure ? "#1a3310" : "#2a2a2a",
      primaryColor: isRacing ? "#ff6600" : isAdventure ? "#00aa00" : "#6666ff",
      secondaryColor: isRacing ? "#ffaa00" : isAdventure ? "#66cc66" : "#aaaaff",
      instructions: [
        isRacing ? "ใช้ WASD เพื่อขับรถ" : "ใช้ WASD เพื่อเดิน",
        "กด Space เพื่อกระโดด",
        isRacing ? "หลีกเลี่ยงอุปสรรค" : "เก็บสมบัติ"
      ]
    }
  };
}